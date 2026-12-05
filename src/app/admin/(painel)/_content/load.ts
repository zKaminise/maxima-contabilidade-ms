import 'server-only';
import { notFound } from 'next/navigation';
import { isDoc, EMPTY_DOC } from '@/lib/content/types';
import type { ReferenceInput } from '@/lib/content/schemas';
import { serverDb } from '@/lib/supabase/server';
import type { ContentKind } from '@/types/database';
import type { EditorData, EditorInitial } from './content-editor';

type Source = Record<string, unknown>;

const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));
const date = (v: unknown) => str(v).slice(0, 10);
const strArray = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

function toReferences(v: unknown): ReferenceInput[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((r): r is Source => !!r && typeof r === 'object')
    .map((r) => ({
      title: str(r.title),
      url: str(r.url),
      institution: str(r.institution),
      accessed_at: date(r.accessed_at),
      published_at: date(r.published_at),
    }));
}

/** Converte uma linha do banco (ou o rascunho salvo) no formato do formulário. */
function toEditorData(kind: ContentKind, s: Source): EditorData {
  const common: EditorData = {
    title: str(s.title),
    slug: str(s.slug),
    content_json: isDoc(s.content_json) ? s.content_json : EMPTY_DOC,
    featured: s.featured === true,
    last_reviewed_at: date(s.last_reviewed_at),
    next_review_at: date(s.next_review_at),
    reviewed_by: str(s.reviewed_by),
    review_notes: str(s.review_notes),
    review_pending: s.review_pending === true,
    seo_title: str(s.seo_title),
    seo_description: str(s.seo_description),
    references: toReferences(s.references),
  };
  if (kind === 'article') {
    return {
      ...common,
      subtitle: str(s.subtitle),
      excerpt: str(s.excerpt),
      author_name: str(s.author_name),
      category_id: str(s.category_id),
      cover_image_id: str(s.cover_image_id),
      cover_alt: str(s.cover_alt),
    };
  }
  return {
    ...common,
    term: str(s.term),
    alphabet_letter: str(s.alphabet_letter) || 'A',
    short_definition: str(s.short_definition),
    synonyms: strArray(s.synonyms),
    keywords: strArray(s.keywords),
    related_term_ids: strArray(s.related_term_ids),
  };
}

/**
 * Carrega tudo o que o editor precisa: a versão de trabalho (rascunho pendente
 * de um conteúdo publicado, se existir, ou a própria linha), capa e termos
 * relacionados. Usa o cliente com a sessão do usuário (RLS da equipe).
 */
export async function loadEditor(kind: ContentKind, id: string): Promise<EditorInitial> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await serverDb();
  const table = kind === 'article' ? 'articles' : 'glossary_terms';
  const fk = kind === 'article' ? 'article_id' : 'term_id';

  const [{ data: row }, { data: draft }, { data: refs }, related, { count: revisions }] = await Promise.all([
    db.from(table).select('*').eq('id', id).is('deleted_at', null).maybeSingle(),
    db.from('content_drafts').select('data').eq(fk, id).maybeSingle(),
    db.from('content_references').select('title, url, institution, accessed_at, published_at').eq(fk, id).order('sort_order'),
    kind === 'glossary_term'
      ? db.from('glossary_related_terms').select('related_term_id').eq('term_id', id)
      : Promise.resolve({ data: [] as { related_term_id: string }[] }),
    db.from('content_revisions').select('id', { count: 'exact', head: true }).eq(fk, id).eq('action', 'publish'),
  ]);
  if (!row) notFound();
  const r = row as unknown as Source;

  const base: Source = {
    ...r,
    references: refs ?? [],
    related_term_ids: (related.data ?? []).map((x) => x.related_term_id),
  };
  const hasPendingDraft = !!draft && r.status === 'published';
  const source = hasPendingDraft && draft.data && typeof draft.data === 'object' ? { ...base, ...(draft.data as Source) } : base;
  const data = toEditorData(kind, source);

  // Capa (artigos) e nomes dos termos relacionados (glossário).
  let cover: EditorInitial['cover'] = null;
  if (kind === 'article' && data.cover_image_id) {
    const { data: m } = await db.from('media_assets').select('id, public_url, alt_text, width, height, caption').eq('id', data.cover_image_id).maybeSingle();
    cover = m ?? null;
  }
  let relatedTerms: EditorInitial['relatedTerms'] = [];
  if (kind === 'glossary_term' && data.related_term_ids?.length) {
    const { data: terms } = await db.from('glossary_terms').select('id, term').in('id', data.related_term_ids).is('deleted_at', null);
    const order = new Map(data.related_term_ids.map((tid, i) => [tid, i]));
    relatedTerms = (terms ?? []).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    data.related_term_ids = relatedTerms.map((t) => t.id);
  }

  return {
    id,
    kind,
    status: r.status as EditorInitial['status'],
    version: Number(r.version),
    hasPendingDraft,
    publishedAt: (r.published_at as string | null) ?? null,
    everPublished: !!r.published_at || !!r.original_published_at || (revisions ?? 0) > 0,
    data,
    cover,
    relatedTerms,
  };
}

export async function loadCategories(kind: ContentKind) {
  const db = await serverDb();
  const { data } = await db.from('categories').select('id, name').eq('content_type', kind).order('sort_order').order('name');
  return data ?? [];
}
