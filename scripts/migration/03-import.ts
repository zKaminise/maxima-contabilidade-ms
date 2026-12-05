/**
 * Etapa 3 da migração: importa o conteúdo normalizado para o Supabase.
 *
 *   npx tsx scripts/migration/03-import.ts            # simulação (padrão): valida e mostra o plano
 *   npx tsx scripts/migration/03-import.ts --apply    # grava no banco e no Storage
 *   npx tsx scripts/migration/03-import.ts --apply --overwrite   # sobrescreve registros já importados
 *   --only=media,articles,glossary,links,redirects    # limita as etapas
 *
 * Idempotente: registros são identificados pelo slug (artigos e termos), pelo
 * caminho no Storage (mídia), por seção+grupo+URL (links) e pela origem
 * (redirecionamentos). Sem --overwrite, registros existentes não são alterados,
 * o que preserva edições feitas depois pelo painel.
 *
 * Requer SUPABASE_SERVICE_ROLE_KEY em .env.local (somente para este script,
 * executado localmente; a chave nunca é usada no navegador nem versionada).
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import sharp from 'sharp';
import { SLUG_PATTERN } from '../../src/lib/content/text';

config({ path: '.env.local', quiet: true });

const ROOT = process.cwd();
const CACHE = path.join(ROOT, '.migration-cache');
const NORMALIZED = path.join(CACHE, 'normalized');
const MEDIA_CACHE = path.join(CACHE, 'media', 'legacy');
const USER_AGENT = 'MaximaContabilidade-Migracao/1.0 (migração autorizada do site institucional)';

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const OVERWRITE = args.includes('--overwrite');
const ONLY = args.find((a) => a.startsWith('--only='))?.slice(7).split(',') ?? null;
const step = (name: string) => !ONLY || ONLY.includes(name);

type Doc = { type: 'doc'; content: unknown[] };
type NormalizedArticle = {
  legacy_id: number;
  title: string;
  slug: string;
  excerpt: string;
  content_json: Doc;
  content_text: string;
  reading_minutes: number;
  author_name: string | null;
  category_slug: string | null;
  tag_slugs: string[];
  cover_storage_path: string | null;
  cover_alt: string | null;
  original_published_at: string | null;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  original_url: string;
  review_pending: boolean;
  review_notes: string | null;
};
type NormalizedTerm = {
  term: string;
  title: string;
  slug: string;
  alphabet_letter: string;
  short_definition: string;
  content_json: Doc;
  content_text: string;
  reading_minutes: number;
  published_at: string | null;
  original_url: string;
  seo_description: string | null;
  status: 'published' | 'draft';
  review_pending: boolean;
  review_notes: string | null;
};
type NormalizedMedia = {
  legacy_url: string;
  storage_path: string;
  public_url: string;
  alt: string;
  width: number | null;
  height: number | null;
  mime: string;
  file_name: string;
};
type NormalizedLink = {
  section: 'links-uteis' | 'certidoes' | 'conselhos';
  group_name: string;
  title: string;
  url: string;
  uf: string | null;
  sort_order: number;
};

const report = {
  mode: APPLY ? (OVERWRITE ? 'apply+overwrite' : 'apply') : 'dry-run',
  started_at: new Date().toISOString(),
  validation_errors: [] as string[],
  media: { planned: 0, uploaded: 0, skipped: 0, failed: [] as string[] },
  articles: { planned: 0, written: 0, skipped: 0 },
  glossary: { planned: 0, published: 0, drafts: 0, written: 0, skipped: 0 },
  links: { planned: 0, written: 0 },
  redirects: { planned: 0, written: 0 },
  verification: {} as Record<string, number | string>,
};

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(path.join(NORMALIZED, file), 'utf8')) as T;
}

const clip = (value: string | null | undefined, max: number) => {
  if (!value) return value ?? null;
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > max * 0.6 ? space : cut.length).replace(/[,;:.\s]+$/, '')}…`;
};

// ---------------------------------------------------------------------------
// Validação (executada sempre, inclusive na simulação)
// ---------------------------------------------------------------------------
function validateArticle(a: NormalizedArticle) {
  const errors: string[] = [];
  if (!a.title || a.title.length > 200) errors.push('título vazio ou com mais de 200 caracteres');
  if (!SLUG_PATTERN.test(a.slug) || a.slug.length > 160) errors.push('slug inválido');
  if (!a.content_text.trim()) errors.push('conteúdo vazio');
  if (!a.published_at) errors.push('sem data de publicação');
  return errors.map((e) => `artigo ${a.slug}: ${e}`);
}

function validateTerm(t: NormalizedTerm) {
  const errors: string[] = [];
  if (!t.term || t.term.length > 160) errors.push('termo vazio ou longo demais');
  if (!t.title || t.title.length > 200) errors.push('título vazio ou longo demais');
  if (!SLUG_PATTERN.test(t.slug) || t.slug.length > 160) errors.push('slug inválido');
  if (!/^([A-Z]|#)$/.test(t.alphabet_letter)) errors.push('letra inválida');
  if (t.status === 'published' && !t.content_text.trim()) errors.push('publicado sem conteúdo');
  return errors.map((e) => `termo ${t.slug}: ${e}`);
}

// ---------------------------------------------------------------------------
// Mídia: baixa do site anterior (com cache), converte para WebP e envia ao Storage
// ---------------------------------------------------------------------------
async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

async function loadLegacyImage(media: NormalizedMedia): Promise<Buffer> {
  await mkdir(MEDIA_CACHE, { recursive: true });
  const local = path.join(MEDIA_CACHE, media.file_name);
  if (existsSync(local)) return readFile(local);
  const res = await fetch(media.legacy_url, { headers: { 'user-agent': USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(local, buffer);
  await sleep(800);
  return buffer;
}

async function importMedia(db: SupabaseClient | null, items: NormalizedMedia[]) {
  const ids = new Map<string, string>();
  for (const item of items) {
    report.media.planned++;
    try {
      const original = await loadLegacyImage(item);
      const image = sharp(original).rotate().resize({ width: 1600, withoutEnlargement: true });
      const webp = await image.webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      if (!db) continue;
      const { data: existing } = await db
        .from('media_assets')
        .select('id')
        .eq('bucket', 'media')
        .eq('storage_path', item.storage_path)
        .maybeSingle();
      if (existing && !OVERWRITE) {
        ids.set(item.storage_path, existing.id);
        report.media.skipped++;
        continue;
      }
      const upload = await db.storage.from('media').upload(item.storage_path, webp.data, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: true,
      });
      if (upload.error) throw upload.error;
      const row = {
        bucket: 'media',
        storage_path: item.storage_path,
        public_url: db.storage.from('media').getPublicUrl(item.storage_path).data.publicUrl,
        file_name: item.storage_path.split('/').pop()!,
        mime_type: 'image/webp',
        file_size: webp.info.size,
        width: webp.info.width,
        height: webp.info.height,
        alt_text: clip(item.alt, 300) ?? '',
        source: 'Site anterior (maximacontabilidadems.com.br)',
      };
      const { data, error } = await db
        .from('media_assets')
        .upsert(row, { onConflict: 'bucket,storage_path' })
        .select('id')
        .single();
      if (error) throw error;
      ids.set(item.storage_path, data.id);
      report.media.uploaded++;
    } catch (error) {
      report.media.failed.push(`${item.legacy_url}: ${(error as Error).message}`);
    }
  }
  return ids;
}

// ---------------------------------------------------------------------------
// Gravação em lotes
// ---------------------------------------------------------------------------
async function upsertBatch(
  db: SupabaseClient,
  table: 'articles' | 'glossary_terms',
  rows: Record<string, unknown>[],
): Promise<{ written: number; skipped: number }> {
  const slugs = rows.map((r) => r.slug as string);
  const { data: existing, error } = await db.from(table).select('slug').in('slug', slugs);
  if (error) throw error;
  const known = new Set((existing ?? []).map((r) => r.slug as string));
  const toWrite = OVERWRITE ? rows : rows.filter((r) => !known.has(r.slug as string));
  if (toWrite.length) {
    const { error: writeError } = await db.from(table).upsert(toWrite, { onConflict: 'slug' });
    if (writeError) throw new Error(`${table}: ${writeError.message}`);
  }
  return { written: toWrite.length, skipped: rows.length - toWrite.length };
}

async function main() {
  const articles = await readJson<NormalizedArticle[]>('articles.json');
  const glossary = await readJson<NormalizedTerm[]>('glossary.json');
  const media = await readJson<{ used: NormalizedMedia[] }>('media.json');
  const links = await readJson<NormalizedLink[]>('useful-links.json');

  for (const a of articles) report.validation_errors.push(...validateArticle(a));
  for (const t of glossary) report.validation_errors.push(...validateTerm(t));
  const slugCount = new Map<string, number>();
  for (const t of glossary) slugCount.set(t.slug, (slugCount.get(t.slug) ?? 0) + 1);
  for (const [slug, n] of slugCount) if (n > 1) report.validation_errors.push(`termo ${slug}: slug repetido ${n}x`);

  if (report.validation_errors.length) {
    console.error('Erros de validação:\n' + report.validation_errors.join('\n'));
    process.exitCode = 1;
    return;
  }

  let db: SupabaseClient | null = null;
  if (APPLY) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      console.error(
        'Para gravar, defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY em .env.local ' +
          '(Supabase → Project Settings → API keys). O arquivo .env.local não é versionado.',
      );
      process.exitCode = 1;
      return;
    }
    db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }

  // Mídia ------------------------------------------------------------------
  let mediaIds = new Map<string, string>();
  if (step('media')) mediaIds = await importMedia(db, media.used);

  // Categorias (criadas pela migração de seed) ------------------------------
  const categoryIds = new Map<string, string>();
  if (db) {
    const { data, error } = await db.from('categories').select('id, slug').eq('content_type', 'article');
    if (error) throw error;
    for (const c of data ?? []) categoryIds.set(c.slug, c.id);
  }

  // Artigos ----------------------------------------------------------------
  if (step('articles')) {
    if (db && !mediaIds.size) {
      const { data } = await db.from('media_assets').select('id, storage_path').like('storage_path', 'legacy/%');
      for (const m of data ?? []) mediaIds.set(m.storage_path, m.id);
    }
    const rows = articles.map((a) => ({
      title: a.title,
      slug: a.slug,
      excerpt: clip(a.excerpt, 600) ?? '',
      content_json: a.content_json,
      content_text: a.content_text,
      reading_minutes: Math.min(240, Math.max(1, a.reading_minutes)),
      author_name: a.author_name,
      category_id: (a.category_slug && categoryIds.get(a.category_slug)) || null,
      cover_image_id: (a.cover_storage_path && mediaIds.get(a.cover_storage_path)) || null,
      cover_alt: clip(a.cover_alt, 300),
      status: 'published',
      published_at: a.published_at,
      original_published_at: a.original_published_at,
      seo_title: clip(a.seo_title, 70),
      seo_description: clip(a.seo_description, 170),
      original_url: a.original_url,
      review_pending: a.review_pending,
      review_notes: clip(a.review_notes, 2000),
    }));
    report.articles.planned = rows.length;
    if (db) {
      if (categoryIds.size === 0) throw new Error('Categorias não encontradas: aplique as migrações antes de importar.');
      const r = await upsertBatch(db, 'articles', rows);
      report.articles.written = r.written;
      report.articles.skipped = r.skipped;
    }
  }

  // Glossário --------------------------------------------------------------
  if (step('glossary')) {
    const rows = glossary.map((t) => ({
      term: t.term,
      title: t.title,
      slug: t.slug,
      alphabet_letter: t.alphabet_letter,
      short_definition: clip(t.short_definition, 600) ?? '',
      content_json: t.content_json,
      content_text: t.content_text,
      reading_minutes: Math.min(240, Math.max(1, t.reading_minutes)),
      status: t.status,
      published_at: t.status === 'published' ? t.published_at : null,
      original_published_at: t.published_at,
      seo_description: clip(t.seo_description, 170) || null,
      original_url: t.original_url,
      review_pending: t.review_pending,
      review_notes: clip(t.review_notes, 2000),
    }));
    report.glossary.planned = rows.length;
    report.glossary.published = rows.filter((r) => r.status === 'published').length;
    report.glossary.drafts = rows.length - report.glossary.published;
    if (db) {
      for (let i = 0; i < rows.length; i += 50) {
        const r = await upsertBatch(db, 'glossary_terms', rows.slice(i, i + 50));
        report.glossary.written += r.written;
        report.glossary.skipped += r.skipped;
        process.stdout.write(`\rGlossário: ${Math.min(i + 50, rows.length)}/${rows.length}`);
      }
      process.stdout.write('\n');
    }
  }

  // Links úteis ------------------------------------------------------------
  if (step('links')) {
    const unique = new Map<string, NormalizedLink>();
    for (const l of links) unique.set(`${l.section}|${l.group_name}|${l.url}`, l);
    const rows = [...unique.values()].map((l) => ({ ...l, title: clip(l.title, 200)!, group_name: clip(l.group_name, 120)! }));
    report.links.planned = rows.length;
    if (db) {
      const { error, count } = await db
        .from('useful_links')
        .upsert(rows, { onConflict: 'section,group_name,url', ignoreDuplicates: !OVERWRITE, count: 'exact' });
      if (error) throw new Error(`useful_links: ${error.message}`);
      report.links.written = count ?? 0;
    }
  }

  // Redirecionamentos de termos sem conteúdo (rascunhos) -----------------------
  if (step('redirects')) {
    const rows = glossary
      .filter((t) => t.status === 'draft')
      .map((t) => ({
        source_path: `/glossario/${t.slug}`,
        destination_path: `/glossario?letra=${t.alphabet_letter === '#' ? '%23' : t.alphabet_letter}`,
        status_code: 307,
        origin: 'legacy',
      }));
    report.redirects.planned = rows.length;
    if (db && rows.length) {
      const { error, count } = await db
        .from('redirects')
        .upsert(rows, { onConflict: 'source_path', ignoreDuplicates: true, count: 'exact' });
      if (error) throw new Error(`redirects: ${error.message}`);
      report.redirects.written = count ?? 0;
    }
  }

  // Verificação pós-importação --------------------------------------------
  if (db) {
    type Filter = { eq(column: string, value: string): Filter; is(column: string, value: null): Filter };
    const count = async (table: 'articles' | 'glossary_terms' | 'useful_links' | 'media_assets' | 'redirects', filter?: (q: Filter) => Filter) => {
      let q = db!.from(table).select('id', { count: 'exact', head: true });
      if (filter) q = filter(q as unknown as Filter) as unknown as typeof q;
      const { count: n, error } = await q;
      if (error) throw error;
      return n ?? 0;
    };
    report.verification = {
      articles_published: await count('articles', (q) => q.eq('status', 'published').is('deleted_at', null)),
      glossary_published: await count('glossary_terms', (q) => q.eq('status', 'published').is('deleted_at', null)),
      glossary_drafts: await count('glossary_terms', (q) => q.eq('status', 'draft').is('deleted_at', null)),
      useful_links: await count('useful_links'),
      media_assets: await count('media_assets'),
      legacy_redirects: await count('redirects', (q) => q.eq('origin', 'legacy')),
    };
    const ok =
      report.verification.articles_published === articles.length &&
      Number(report.verification.glossary_published) + Number(report.verification.glossary_drafts) === glossary.length;
    report.verification.status = ok ? 'ok' : 'divergente: confira o relatório';
  }

  const hash = createHash('sha256')
    .update(JSON.stringify({ a: articles.map((a) => a.slug), g: glossary.map((t) => t.slug) }))
    .digest('hex')
    .slice(0, 12);
  const finalReport = { ...report, finished_at: new Date().toISOString(), dataset_fingerprint: hash };
  await writeFile(path.join(CACHE, `import-report-${report.mode}.json`), JSON.stringify(finalReport, null, 2));
  console.log(JSON.stringify({ ...finalReport, validation_errors: finalReport.validation_errors.length }, null, 2));
  if (report.media.failed.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
