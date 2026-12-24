import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { COVER_HEIGHT, COVER_WIDTH, coverUrl, pickCover } from '@/lib/content/covers';
import { publicDb } from '@/lib/supabase/public';
import { definitionOrFirstParagraph, isWeakDefinition } from '@/lib/content/analysis';
import { isDoc, type Doc, EMPTY_DOC } from '@/lib/content/types';

/**
 * Leituras públicas de conteúdo (blog, glossário, links e FAQ).
 *
 * Todas rodam com o cliente anônimo dentro de `'use cache'` e recebem tags de
 * cache. O painel invalida essas tags ao publicar, despublicar ou editar.
 * Agendamentos aparecem em até 1 hora (cacheLife 'hours'), porque o conteúdo só
 * fica público quando `published_at <= now()`.
 */
export const TAGS = {
  articles: 'articles',
  article: (slug: string) => `article:${slug}`,
  glossary: 'glossary',
  term: (slug: string) => `term:${slug}`,
  links: 'useful-links',
  faq: 'faq',
  categories: 'categories',
  media: 'media',
} as const;

const ARTICLE_CARD = `id, title, subtitle, slug, excerpt, reading_minutes, published_at, featured,
  cover_alt, category:categories(id, name, slug),
  cover:media_assets!articles_cover_image_id_fkey(public_url, width, height, alt_text)`;

export type ArticleCard = {
  id: string;
  title: string;
  subtitle: string | null;
  slug: string;
  excerpt: string;
  reading_minutes: number;
  published_at: string;
  featured: boolean;
  cover_alt: string | null;
  category: { id: string; name: string; slug: string } | null;
  /** Nunca vazia: sem capa própria, entra uma foto do site ligada ao assunto. */
  cover: { public_url: string; width: number | null; height: number | null; alt_text: string };
};

function withCover<T extends ArticleCard>(row: T): T {
  if (row.cover) return row;
  const cover = pickCover({ slug: row.slug, title: row.title, excerpt: row.excerpt, category: row.category?.name });
  return { ...row, cover_alt: null, cover: { public_url: coverUrl(cover.id), width: COVER_WIDTH, height: COVER_HEIGHT, alt_text: cover.alt } };
}
const withCovers = (rows: unknown) => ((rows ?? []) as ArticleCard[]).map((row) => withCover(row));

export type ArticleDetail = ArticleCard & {
  content_json: Doc;
  author_name: string | null;
  original_published_at: string | null;
  updated_at: string;
  last_reviewed_at: string | null;
  reviewed_by: string | null;
  seo_title: string | null;
  seo_description: string | null;
};

function nowIso() {
  return new Date().toISOString();
}

export async function getCategories() {
  'use cache';
  cacheTag(TAGS.categories);
  cacheLife('days');
  const { data } = await publicDb()
    .from('categories')
    .select('id, name, slug, description')
    .eq('content_type', 'article')
    .order('sort_order');
  return data ?? [];
}

/** Categorias que têm artigo publicado: o filtro do blog não oferece uma lista vazia. */
export async function getUsedCategories() {
  'use cache';
  cacheTag(TAGS.articles, TAGS.categories);
  cacheLife('hours');
  const [categories, { data }] = await Promise.all([
    getCategories(),
    publicDb()
      .from('articles')
      .select('category_id')
      .eq('status', 'published')
      .is('deleted_at', null)
      .lte('published_at', nowIso()),
  ]);
  const used = new Set((data ?? []).map((a) => a.category_id));
  return categories.filter((c) => used.has(c.id));
}

export async function getLatestArticles(limit = 3): Promise<ArticleCard[]> {
  'use cache';
  cacheTag(TAGS.articles);
  cacheLife('hours');
  const { data, error } = await publicDb()
    .from('articles')
    .select(ARTICLE_CARD)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowIso())
    .order('published_at', { ascending: false })
    .limit(limit);
  if (error) console.error('getLatestArticles', error.message);
  return withCovers(data);
}

export async function listArticles(params: { query?: string; categoryId?: string; page: number; perPage: number }) {
  'use cache';
  cacheTag(TAGS.articles);
  cacheLife('hours');
  const db = publicDb();
  const { data: hits, error } = await db.rpc('search_articles', {
    p_query: params.query || undefined,
    p_category: params.categoryId || undefined,
    p_limit: params.perPage,
    p_offset: (params.page - 1) * params.perPage,
  });
  if (error) {
    console.error('listArticles', error.message);
    return { items: [] as ArticleCard[], total: 0 };
  }
  const ids = (hits ?? []).map((h) => h.id);
  const total = Number(hits?.[0]?.total_count ?? 0);
  if (!ids.length) return { items: [] as ArticleCard[], total };
  const { data } = await db.from('articles').select(ARTICLE_CARD).in('id', ids);
  const byId = new Map(withCovers(data).map((a) => [a.id, a]));
  return { items: ids.map((id) => byId.get(id)).filter(Boolean) as ArticleCard[], total };
}

export async function getArticle(slug: string): Promise<ArticleDetail | null> {
  'use cache';
  cacheTag(TAGS.articles, TAGS.article(slug));
  cacheLife('hours');
  const { data, error } = await publicDb()
    .from('articles')
    .select(
      `${ARTICLE_CARD}, content_json, author_name, original_published_at, updated_at, last_reviewed_at,
       reviewed_by, seo_title, seo_description`,
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowIso())
    .maybeSingle();
  if (error) console.error('getArticle', error.message);
  if (!data) return null;
  const article = withCover(data as unknown as ArticleDetail);
  return { ...article, content_json: isDoc(article.content_json) ? article.content_json : EMPTY_DOC };
}

export async function getArticleSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  'use cache';
  cacheTag(TAGS.articles);
  cacheLife('hours');
  const { data } = await publicDb()
    .from('articles')
    .select('slug, updated_at')
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowIso())
    .order('published_at', { ascending: false });
  return data ?? [];
}

export async function getRelatedArticles(articleId: string, categoryId: string | null, limit = 3) {
  'use cache';
  cacheTag(TAGS.articles);
  cacheLife('hours');
  let query = publicDb()
    .from('articles')
    .select(ARTICLE_CARD)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowIso())
    .neq('id', articleId)
    .order('published_at', { ascending: false })
    .limit(limit);
  if (categoryId) query = query.eq('category_id', categoryId);
  const { data } = await query;
  return withCovers(data);
}

// ---------------------------------------------------------------------------
// Glossário
// ---------------------------------------------------------------------------
export type TermCard = {
  id: string;
  term: string;
  title: string;
  slug: string;
  alphabet_letter: string;
  short_definition: string;
};

export type TermDetail = TermCard & {
  content_json: Doc;
  synonyms: string[];
  published_at: string;
  original_published_at: string | null;
  updated_at: string;
  last_reviewed_at: string | null;
  reviewed_by: string | null;
  seo_title: string | null;
  seo_description: string | null;
};

export async function getLetterCounts(): Promise<Record<string, number>> {
  'use cache';
  cacheTag(TAGS.glossary);
  cacheLife('hours');
  const { data, error } = await publicDb().rpc('glossary_letter_counts');
  if (error) console.error('getLetterCounts', error.message);
  return Object.fromEntries((data ?? []).map((r) => [r.letter, Number(r.total)]));
}

export async function searchGlossary(params: { query?: string; letter?: string; page: number; perPage: number }) {
  'use cache';
  cacheTag(TAGS.glossary);
  cacheLife('hours');
  const { data, error } = await publicDb().rpc('search_glossary', {
    p_query: params.query || undefined,
    p_letter: params.letter || undefined,
    p_limit: params.perPage,
    p_offset: (params.page - 1) * params.perPage,
  });
  if (error) console.error('searchGlossary', error.message);
  const rows = data ?? [];
  const weakIds = rows.filter((r) => isWeakDefinition(r.short_definition)).map((r) => r.id);
  const docs = new Map<string, Doc>();
  if (weakIds.length) {
    const { data: full } = await publicDb().from('glossary_terms').select('id, content_json').in('id', weakIds);
    for (const t of full ?? []) if (isDoc(t.content_json)) docs.set(t.id, t.content_json);
  }
  return {
    items: rows.map(({ id, term, title, slug, alphabet_letter, short_definition }) => ({
      id,
      term,
      title,
      slug,
      alphabet_letter,
      short_definition: definitionOrFirstParagraph(short_definition, docs.get(id) ?? EMPTY_DOC),
    })) as TermCard[],
    total: Number(rows[0]?.total_count ?? 0),
  };
}

export async function getTerm(slug: string): Promise<TermDetail | null> {
  'use cache';
  cacheTag(TAGS.glossary, TAGS.term(slug));
  cacheLife('hours');
  const { data, error } = await publicDb()
    .from('glossary_terms')
    .select(
      `id, term, title, slug, alphabet_letter, short_definition, content_json, synonyms, published_at,
       original_published_at, updated_at, last_reviewed_at, reviewed_by, seo_title, seo_description`,
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowIso())
    .maybeSingle();
  if (error) console.error('getTerm', error.message);
  if (!data) return null;
  const term = data as unknown as TermDetail;
  return { ...term, content_json: isDoc(term.content_json) ? term.content_json : EMPTY_DOC };
}

/** Termos relacionados: os escolhidos no painel ou, na falta deles, vizinhos da mesma letra. */
export async function getRelatedTerms(termId: string, letter: string, limit = 6): Promise<TermCard[]> {
  'use cache';
  cacheTag(TAGS.glossary);
  cacheLife('hours');
  const db = publicDb();
  const { data: rel } = await db
    .from('glossary_related_terms')
    .select('related:glossary_terms!glossary_related_terms_related_term_id_fkey(id, term, title, slug, alphabet_letter, short_definition, status, deleted_at, published_at)')
    .eq('term_id', termId)
    .limit(limit);
  const chosen = ((rel ?? []) as unknown as { related: (TermCard & { status: string; deleted_at: string | null; published_at: string | null }) | null }[])
    .map((r) => r.related)
    .filter((t): t is NonNullable<typeof t> => !!t && t.status === 'published' && !t.deleted_at && !!t.published_at && t.published_at <= nowIso())
    .map(({ id, term, title, slug, alphabet_letter, short_definition }) => ({ id, term, title, slug, alphabet_letter, short_definition }));
  if (chosen.length) return chosen;
  const { data } = await db
    .from('glossary_terms')
    .select('id, term, title, slug, alphabet_letter, short_definition')
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowIso())
    .eq('alphabet_letter', letter)
    .neq('id', termId)
    .order('term_normalized')
    .limit(40);
  const pool = (data ?? []) as TermCard[];
  // Seleção estável (mesmo resultado a cada renderização) espalhada pela letra.
  const step = Math.max(1, Math.floor(pool.length / limit));
  const offset = [...termId].reduce((n, c) => n + c.charCodeAt(0), 0) % step;
  return pool.filter((_, i) => i % step === offset).slice(0, limit);
}

export async function getTermSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  'use cache';
  cacheTag(TAGS.glossary);
  cacheLife('hours');
  const db = publicDb();
  const out: { slug: string; updated_at: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from('glossary_terms')
      .select('slug, updated_at')
      .eq('status', 'published')
      .is('deleted_at', null)
      .lte('published_at', nowIso())
      .order('slug')
      .range(from, from + 999);
    if (error || !data?.length) break;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

export async function getFeaturedTerms(limit = 8): Promise<TermCard[]> {
  'use cache';
  cacheTag(TAGS.glossary);
  cacheLife('hours');
  const { data } = await publicDb()
    .from('glossary_terms')
    .select('id, term, title, slug, alphabet_letter, short_definition')
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowIso())
    .order('featured', { ascending: false })
    .order('updated_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as TermCard[];
}

// ---------------------------------------------------------------------------
// Links úteis e FAQ
// ---------------------------------------------------------------------------
export async function getUsefulLinks() {
  'use cache';
  cacheTag(TAGS.links);
  cacheLife('days');
  const { data } = await publicDb()
    .from('useful_links')
    .select('id, section, group_name, title, url, description, uf, sort_order')
    .eq('active', true)
    .order('section')
    .order('group_name')
    .order('sort_order');
  return data ?? [];
}

export async function getFaq(context?: string) {
  'use cache';
  cacheTag(TAGS.faq);
  cacheLife('days');
  let query = publicDb().from('faq_items').select('id, context, question, answer').eq('active', true).order('sort_order');
  if (context) query = query.in('context', [context, 'geral']);
  const { data } = await query;
  return data ?? [];
}
