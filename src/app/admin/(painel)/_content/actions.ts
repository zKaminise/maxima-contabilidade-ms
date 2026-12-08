'use server';

import { redirect } from 'next/navigation';
import { updateTag } from 'next/cache';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { docToPlainText, readingMinutes } from '@/lib/content/analysis';
import { sanitizeDoc } from '@/lib/content/sanitize';
import { articleSchema, publishProblems, termSchema } from '@/lib/content/schemas';
import { canonicalTermFromTitle, letterForTerm, slugify } from '@/lib/content/text';
import { TAGS } from '@/lib/data/content';
import { REDIRECTS_TAG } from '@/lib/data/redirects';
import { serverDb } from '@/lib/supabase/server';
import type { ContentKind, Json } from '@/types/database';

type SaveResult = { version: number; hasPendingDraft: boolean; slug: string };
type Db = Awaited<ReturnType<typeof serverDb>>;

/**
 * Endereço da página (slug), sempre automático: segue o título enquanto o conteúdo nunca
 * foi publicado e fica fixo depois da primeira publicação, para não quebrar links já
 * compartilhados. Se outro conteúdo já usa o endereço, acrescenta -2, -3…
 */
async function resolveSlug(db: Db, kind: ContentKind, id: string, raw: unknown): Promise<string> {
  const table = kind === 'article' ? 'articles' : 'glossary_terms';
  const { data: row, error } = await db.from(table).select('slug, published_at').eq('id', id).maybeSingle();
  if (error) throw error;
  if (!row) throw new ActionError('Conteúdo não encontrado. Recarregue a página.');
  if (row.published_at) return row.slug;
  const title = raw && typeof raw === 'object' && typeof (raw as { title?: unknown }).title === 'string' ? (raw as { title: string }).title : '';
  const base = slugify(title, 150);
  if (!base || base === row.slug) return row.slug;
  const candidates = [base, ...Array.from({ length: 49 }, (_, i) => `${base}-${i + 2}`)];
  const { data: taken, error: takenError } = await db.from(table).select('slug').neq('id', id).in('slug', candidates);
  if (takenError) throw takenError;
  const used = new Set((taken ?? []).map((t) => t.slug));
  return candidates.find((c) => !used.has(c)) ?? row.slug;
}

function withSlug(raw: unknown, slug: string) {
  return { ...(raw && typeof raw === 'object' ? raw : {}), slug };
}

/** Valida, sanitiza e completa os dados vindos do editor. */
function buildPayload(kind: ContentKind, raw: unknown) {
  const schema = kind === 'article' ? articleSchema : termSchema;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
  const data = parsed.data as Record<string, unknown> & { content_json: unknown };
  const doc = sanitizeDoc(data.content_json);
  const text = docToPlainText(doc);
  const empty = (v: unknown) => (v === '' ? null : v);
  const payload: Record<string, unknown> = {
    ...Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === 'string' ? empty(v) : v])),
    content_json: doc,
    content_text: text,
    reading_minutes: readingMinutes(text),
  };
  if (kind === 'article') payload.excerpt = payload.excerpt ?? '';
  else payload.short_definition = payload.short_definition ?? '';
  return payload;
}

function invalidatePublic(kind: ContentKind) {
  if (kind === 'article') updateTag(TAGS.articles);
  else updateTag(TAGS.glossary);
  updateTag(REDIRECTS_TAG);
}

export type CreateState = { error?: string } | null;

export async function createContentAction(kind: ContentKind, _prev: CreateState, formData: FormData): Promise<CreateState> {
  const result = await runAction(() => createContent(kind, formData));
  return result.ok ? null : { error: result.error };
}

async function createContent(kind: ContentKind, formData: FormData): Promise<never> {
  await assertStaff();
  const title = String(formData.get('title') ?? '').trim().slice(0, 200);
  if (title.length < 1) throw new ActionError('Informe um título.');
  const db = await serverDb();
  const base = slugify(title) || 'novo-conteudo';
  let id: string | null = null;
  for (let attempt = 0; attempt < 5 && !id; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${attempt + 1}`;
    const term = kind === 'glossary_term' ? canonicalTermFromTitle(title).slice(0, 160) : undefined;
    const data =
      kind === 'article'
        ? { title, slug }
        : { term, title, slug, alphabet_letter: letterForTerm(term ?? title) };
    const { data: newId, error } = await db.rpc('create_content', { p_kind: kind, p_data: data as Json });
    if (!error) id = newId;
    else if (error.code !== '23505') throw new ActionError('Não foi possível criar o conteúdo. Tente de novo.');
  }
  if (!id) throw new ActionError('Já existem conteúdos com esse título. Use um título diferente.');
  redirect(kind === 'article' ? `/admin/blog/${id}` : `/admin/glossario/${id}`);
}

export async function saveContentAction(kind: ContentKind, id: string, raw: unknown, expectedVersion: number): Promise<ActionResult<SaveResult>> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const slug = await resolveSlug(db, kind, id, raw);
    const payload = buildPayload(kind, withSlug(raw, slug));
    const { data, error } = await db.rpc('save_content', { p_kind: kind, p_id: id, p_data: payload as Json, p_expected_version: expectedVersion });
    if (error) throw error;
    const result = data as { version: number; has_pending_draft: boolean };
    return { version: result.version, hasPendingDraft: result.has_pending_draft, slug };
  });
}

export async function publishContentAction(
  kind: ContentKind,
  id: string,
  raw: unknown,
  expectedVersion: number,
  publishAt?: string | null,
): Promise<ActionResult<{ version: number; action: string; slug: string }>> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const slug = await resolveSlug(db, kind, id, raw);
    const payload = buildPayload(kind, withSlug(raw, slug));
    const problems = publishProblems(kind, payload as { content_text: string; excerpt?: string; short_definition?: string });
    if (problems.length) throw new ActionError(problems.join(' '));
    let when: string | undefined;
    if (publishAt) {
      const date = new Date(publishAt);
      if (Number.isNaN(date.getTime())) throw new ActionError('Data de agendamento inválida.');
      when = date.toISOString();
    }
    const { data, error } = await db.rpc('publish_content', {
      p_kind: kind,
      p_id: id,
      p_data: payload as Json,
      p_expected_version: expectedVersion,
      p_publish_at: when,
    });
    if (error) throw error;
    invalidatePublic(kind);
    return { ...(data as { version: number; action: string }), slug };
  });
}

export async function setStatusAction(kind: ContentKind, id: string, status: 'draft' | 'archived', expectedVersion: number): Promise<ActionResult<{ version: number }>> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const { data, error } = await db.rpc('set_content_status', { p_kind: kind, p_id: id, p_status: status, p_expected_version: expectedVersion });
    if (error) throw error;
    invalidatePublic(kind);
    return data as { version: number };
  });
}

export async function discardDraftAction(kind: ContentKind, id: string): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const { error } = await db.rpc('discard_content_draft', { p_kind: kind, p_id: id });
    if (error) throw error;
    return undefined;
  });
}

export type RevisionItem = { id: string; version: number; action: string; status: string; created_at: string; note: string | null; author: string | null };

export async function listRevisionsAction(kind: ContentKind, id: string): Promise<ActionResult<RevisionItem[]>> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const { data, error } = await db
      .from('content_revisions')
      .select('id, version, action, status, created_at, note, author:profiles!content_revisions_created_by_fkey(full_name)')
      .eq(kind === 'article' ? 'article_id' : 'term_id', id)
      .order('created_at', { ascending: false })
      .limit(25);
    if (error) throw error;
    return (data ?? []).map((r) => {
      const author = (r as unknown as { author: { full_name: string } | null }).author;
      return { id: r.id, version: r.version, action: r.action, status: r.status, created_at: r.created_at, note: r.note, author: author?.full_name ?? null };
    });
  });
}

export async function restoreRevisionAction(revisionId: string): Promise<ActionResult<{ version: number }>> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const { data, error } = await db.rpc('restore_content_revision', { p_revision_id: revisionId });
    if (error) throw error;
    return data as { version: number };
  });
}

export async function deleteContentAction(kind: ContentKind, id: string): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff(true);
    const db = await serverDb();
    const { error } = await db.rpc('soft_delete_content', { p_kind: kind, p_id: id });
    if (error) throw error;
    invalidatePublic(kind);
    return undefined;
  });
}

/** Busca de termos para o seletor de "termos relacionados". */
export async function searchTermsAction(query: string, excludeId?: string): Promise<ActionResult<{ id: string; term: string; slug: string }[]>> {
  return runAction(async () => {
    await assertStaff();
    const q = query.trim().slice(0, 60);
    if (q.length < 2) return [];
    const db = await serverDb();
    let request = db
      .from('glossary_terms')
      .select('id, term, slug')
      .is('deleted_at', null)
      .ilike('term', `%${q.replace(/[%_]/g, '')}%`)
      .order('term')
      .limit(10);
    if (excludeId) request = request.neq('id', excludeId);
    const { data, error } = await request;
    if (error) throw error;
    return data ?? [];
  });
}
