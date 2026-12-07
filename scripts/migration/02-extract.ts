#!/usr/bin/env tsx
/**
 * Etapa 2 da migração — extração e normalização (sem gravar no banco).
 *
 * Lê o cache gerado pela etapa 1 (.migration-cache/) e produz:
 *   .migration-cache/normalized/articles.json
 *   .migration-cache/normalized/glossary.json
 *   .migration-cache/normalized/useful-links.json
 *   .migration-cache/normalized/media.json
 *   .migration-cache/normalized/report.json
 *   docs/content-inventory.csv
 *   docs/legacy-url-mapping.csv
 *
 * Idempotente: pode ser executado quantas vezes for necessário.
 * Uso: npx tsx scripts/migration/02-extract.ts
 */
import * as cheerio from 'cheerio';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { config as loadEnv } from 'dotenv';
import { docToPlainText, readingMinutes, summarize } from '../../src/lib/content/analysis';
import type { Doc } from '../../src/lib/content/types';
import { canonicalTermFromTitle, letterForTerm, slugify } from '../../src/lib/content/text';
import { htmlToDoc } from './lib/html-to-doc';

loadEnv({ path: '.env.local' });
loadEnv();

const ROOT = process.cwd();
const CACHE = join(ROOT, '.migration-cache');
const OUT = join(CACHE, 'normalized');
const ORIGIN = 'https://maximacontabilidadems.com.br';
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://example.supabase.co';
const STORAGE_PUBLIC = `${SUPABASE_URL}/storage/v1/object/public/media`;

type Manifest = { url: string; type: string; lastmod: string | null }[];

const decode = (s: string) => cheerio.load(`<div>${s}</div>`)('div').text().replace(/\s+/g, ' ').trim();
const fileKey = (url: string) => {
  const path = new URL(url).pathname.replace(/^\/|\/$/g, '') || 'home';
  return path.replace(/[^a-z0-9/_-]/gi, '_').replace(/\//g, '__');
};
const csv = (rows: (string | number | null | undefined)[][]) =>
  rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';

// ---------------------------------------------------------------------------
// Mapeamento de URLs legadas → novas rotas
// ---------------------------------------------------------------------------
const STATIC_MAP: Record<string, string> = {
  '/': '/',
  '/home': '/',
  '/blog': '/blog',
  '/bio': '/sobre',
  '/links': '/links-uteis',
  '/links-uteis': '/links-uteis#certidoes',
  '/crcs-estaduais': '/links-uteis#conselhos',
  '/pagina-de-glossario': '/glossario',
  '/glossario': '/glossario',
};

let postSlugs = new Set<string>();
let termSlugs = new Set<string>();

export function mapLegacyPath(pathname: string): string | null {
  const p = ('/' + pathname.replace(/^\/+|\/+$/g, '')).toLowerCase();
  if (STATIC_MAP[p]) return STATIC_MAP[p];
  const parts = p.split('/').filter(Boolean);
  if (parts[0] === 'glossario' && parts[1]) return `/glossario/${parts[1]}`;
  if (parts[0] === 'alfabeto' && parts[1]) return `/glossario?letra=${parts[1].toUpperCase()}`;
  if (parts[0] === 'category' && parts[1]) {
    // Só as categorias que continuam existindo viram filtro; as demais (marcadas em todos os posts) vão para o blog.
    return ['receita-saude', 'imposto-de-renda', 'mei'].includes(parts[1]) ? `/blog?categoria=${parts[1]}` : '/blog';
  }
  if (parts.length === 1 && postSlugs.has(parts[0])) return `/blog/${parts[0]}`;
  if (parts.length === 1 && termSlugs.has(parts[0])) return `/glossario/${parts[0]}`;
  return null;
}

function rewriteHref(href: string): string {
  try {
    const url = new URL(href, ORIGIN);
    if (url.hostname.replace(/^www\./, '') !== 'maximacontabilidadems.com.br') return href;
    const mapped = mapLegacyPath(url.pathname);
    return mapped ?? url.pathname;
  } catch {
    return href;
  }
}

// ---------------------------------------------------------------------------
// Detecção de conteúdo potencialmente desatualizado (para revisão editorial)
// ---------------------------------------------------------------------------
const OUTDATED_PATTERNS: [RegExp, string][] = [
  [/\b20(1\d|2[0-5])\b/, 'menciona ano específico (2010–2025)'],
  [/reforma tribut[aá]ria|\bibs\b|\bcbs\b|imposto seletivo/i, 'trata de reforma tributária (regras em transição)'],
  [/al[ií]quota|faixa de isen[cç][aã]o|limite de faturamento|teto do mei|r\$\s?\d/i, 'cita valores, alíquotas ou limites'],
  [/imposto de renda 20\d\d|declara[cç][aã]o de 20\d\d|prazo .{0,40}20\d\d/i, 'cita prazo ou exercício específico'],
];

function reviewFlags(text: string, title: string): string[] {
  const hay = `${title}\n${text}`;
  return OUTDATED_PATTERNS.filter(([re]) => re.test(hay)).map(([, why]) => why);
}

// ---------------------------------------------------------------------------
async function main() {
  await mkdir(OUT, { recursive: true });
  const manifest: Manifest = JSON.parse(await readFile(join(CACHE, 'manifest.json'), 'utf8'));
  const restPosts = JSON.parse(await readFile(join(CACHE, 'rest', 'posts.json'), 'utf8')) as WpPost[];
  const restCats = JSON.parse(await readFile(join(CACHE, 'rest', 'categories.json'), 'utf8')) as WpTerm[];
  const restMedia = JSON.parse(await readFile(join(CACHE, 'rest', 'media.json'), 'utf8')) as WpMedia[];
  const restAlfabeto = JSON.parse(await readFile(join(CACHE, 'rest', 'alfabeto.json'), 'utf8')) as WpTerm[];

  postSlugs = new Set(restPosts.map((p) => p.slug));
  const glossaryUrls = manifest.filter((m) => m.type === 'glossario' && /\/glossario\/[^/]+\/$/.test(m.url));
  termSlugs = new Set(glossaryUrls.map((m) => m.url.split('/').filter(Boolean).pop()!));

  const report = {
    generated_at: new Date().toISOString(),
    legacy_urls_in_sitemaps: manifest.length,
    articles_found: 0,
    articles_converted: 0,
    terms_found: glossaryUrls.length,
    terms_converted: 0,
    terms_without_content: [] as string[],
    terms_letter_mismatch: [] as { slug: string; legacy: string; computed: string; term: string }[],
    images_found: 0,
    duplicates: [] as { kind: string; key: string; slugs: string[] }[],
    review_flagged: { articles: 0, terms: 0 },
    failures: [] as { url: string; reason: string }[],
    useful_links: 0,
    alfabeto_counts_rest: Object.fromEntries(restAlfabeto.map((t) => [t.slug.toUpperCase(), t.count])),
  };

  // ---------------------------------------------------------------- media
  const mediaById = new Map(restMedia.map((m) => [m.id, m]));
  const usedMedia = new Map<number, { legacy_url: string; storage_path: string; public_url: string; alt: string; width: number | null; height: number | null; mime: string; file_name: string }>();
  const registerMedia = (id: number) => {
    const m = mediaById.get(id);
    if (!m) return null;
    if (!usedMedia.has(id)) {
      const base = slugify(m.source_url.split('/').pop()!.replace(/\.[a-z0-9]+$/i, '')).slice(0, 80) || `midia-${id}`;
      const storage_path = `legacy/${base}.webp`;
      usedMedia.set(id, {
        legacy_url: m.source_url,
        storage_path,
        public_url: `${STORAGE_PUBLIC}/${storage_path}`,
        alt: decode(m.alt_text || ''),
        width: m.media_details?.width ?? null,
        height: m.media_details?.height ?? null,
        mime: m.mime_type,
        file_name: m.source_url.split('/').pop()!,
      });
    }
    return usedMedia.get(id)!;
  };

  // ---------------------------------------------------------------- articles
  // No site anterior todos os artigos foram marcados em quase todas as categorias.
  // A categoria principal é escolhida pelo assunto do título; as demais viram tags.
  const pickCategory = (title: string): string => {
    const t = title.toLowerCase();
    if (t.includes('receita saúde')) return 'receita-saude';
    if (t.includes('imposto de renda')) return 'imposto-de-renda';
    if (/mei/.test(t)) return 'mei';
    if (t.includes('reforma tributária') || t.includes('impostos')) return 'tributos';
    return 'gestao-empresarial';
  };
  const catById = new Map(restCats.map((c) => [c.id, c]));
  const articles = [];
  for (const post of restPosts) {
    report.articles_found++;
    const url = post.link;
    try {
      const title = decode(post.title.rendered);
      const pageFile = join(CACHE, 'pages', fileKey(url) + '.html');
      let seoDescription: string | null = null;
      let seoTitle: string | null = null;
      if (existsSync(pageFile)) {
        const $p = cheerio.load(await readFile(pageFile, 'utf8'));
        seoDescription = $p('meta[name="description"]').attr('content')?.trim() || null;
        // O <title> antigo vinha do Yoast ("Título - Máxima Contabilidade MS"), às vezes já cortado.
        seoTitle = $p('title').text().replace(/\s*[-–|]\s*M[aá]xim[a-z]*(\s.*)?$/i, '').replace(/\s*[-–|]\s*$/, '').trim() || null;
      }
      // Muitos artigos trazem um documento HTML inteiro colado; o <meta description>
      // interno é a melhor fonte de resumo escrita pela própria cliente.
      const innerDesc = cheerio.load(post.content.rendered)('meta[name="description"]').attr('content')?.trim();
      const doc = htmlToDoc(post.content.rendered, { rewriteHref, dropTitleHeading: title });
      const text = docToPlainText(doc);
      const cats = post.categories.map((id) => catById.get(id)).filter(Boolean) as WpTerm[];
      const cover = post.featured_media ? registerMedia(post.featured_media) : null;
      const flags = reviewFlags(text, title);
      if (flags.length) report.review_flagged.articles++;
      // A descrição do Yoast às vezes vinha cortada no meio da frase; nesse caso usa o texto.
      const completeSeoDescription = seoDescription && /[.!?]$/.test(seoDescription) ? seoDescription : null;
      const excerpt = summarize(innerDesc || completeSeoDescription || text, 300);
      articles.push({
        legacy_id: post.id,
        title,
        slug: post.slug,
        excerpt,
        content_json: doc,
        content_text: text,
        reading_minutes: readingMinutes(text),
        author_name: null, // O site anterior exibe apenas o usuário técnico "lau_admin" — autor real a confirmar.
        category_slug: pickCategory(title),
        // As categorias antigas estavam marcadas em praticamente todos os posts e não
        // descrevem o assunto; não são importadas como tags (curadoria editorial posterior).
        legacy_categories: cats.map((c) => c.slug),
        tag_slugs: [] as string[],
        cover_storage_path: cover?.storage_path ?? null,
        cover_alt: cover?.alt || title,
        original_published_at: new Date(post.date_gmt + 'Z').toISOString(),
        published_at: new Date(post.date_gmt + 'Z').toISOString(),
        // Só guarda um título de SEO próprio se não for o título do artigo (inteiro ou cortado).
        seo_title: seoTitle && !title.startsWith(seoTitle) ? seoTitle : null,
        seo_description: completeSeoDescription ? summarize(completeSeoDescription, 160) : null,
        original_url: url,
        review_pending: flags.length > 0,
        review_notes: flags.length ? `Migrado do site anterior. Verificar atualidade: ${flags.join('; ')}.` : null,
      });
      report.articles_converted++;
    } catch (err) {
      report.failures.push({ url, reason: String(err) });
    }
  }

  // Duplicidades de artigos (mesmo título-base, ex.: "IR 2025" e "IR 2026")
  const byBase = new Map<string, string[]>();
  for (const a of articles) {
    const base = slugify(a.title.replace(/\b20\d\d\b/g, ''));
    byBase.set(base, [...(byBase.get(base) ?? []), a.slug]);
  }
  for (const [key, slugs] of byBase) if (slugs.length > 1) report.duplicates.push({ kind: 'article', key, slugs });

  // ---------------------------------------------------------------- glossary
  const glossary = [];
  const seenTerms = new Map<string, string[]>();
  for (const entry of glossaryUrls) {
    const slug = entry.url.split('/').filter(Boolean).pop()!;
    const file = join(CACHE, 'pages', fileKey(entry.url) + '.html');
    if (!existsSync(file)) {
      report.failures.push({ url: entry.url, reason: 'Página não encontrada no cache (execute a etapa 1).' });
      continue;
    }
    try {
      const $ = cheerio.load(await readFile(file, 'utf8'));
      const title = ($('.elementor-widget-theme-post-title h1').first().text() || $('h1').first().text() || $('title').text().replace(/\s*-\s*Máxima Contabilidade MS\s*$/, ''))
        .replace(/\s+/g, ' ')
        .trim();
      const container = $('.elementor-widget-theme-post-content .elementor-widget-container').first();
      if (!container.length) throw new Error('Conteúdo principal não encontrado');
      const doc: Doc = htmlToDoc(container.html() ?? '', { rewriteHref, dropTitleHeading: title });
      const text = docToPlainText(doc);

      const legacyLetterClass = ($('body').attr('class') ?? '') + ' ' + ($('[class*="alfabeto-"]').first().attr('class') ?? '');
      const legacyLetter = legacyLetterClass.match(/\balfabeto-([a-z])\b/)?.[1]?.toUpperCase() ?? null;
      const term = canonicalTermFromTitle(title);
      const computed = letterForTerm(term);
      if (legacyLetter && legacyLetter !== computed) {
        report.terms_letter_mismatch.push({ slug, legacy: legacyLetter, computed, term });
      }
      const firstParagraph = doc.content.find((n) => n.type === 'paragraph');
      const shortDefinition = summarize(firstParagraph ? docToPlainText(firstParagraph) : text, 300);
      const flags = reviewFlags(text, title);
      // Títulos que dependem de contexto ("O que é esse livro?") não identificam o termo.
      if (/(esse|essa|este|esta|isso|isto)/i.test(term)) flags.push('título não identifica o termo; definir nome do verbete');
      if (flags.length) report.review_flagged.terms++;

      const key = term.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      seenTerms.set(key, [...(seenTerms.get(key) ?? []), slug]);

      glossary.push({
        term,
        title,
        slug,
        alphabet_letter: computed,
        legacy_letter: legacyLetter,
        short_definition: shortDefinition,
        content_json: doc,
        content_text: text,
        reading_minutes: readingMinutes(text),
        published_at: entry.lastmod ?? null,
        original_url: entry.url,
        seo_description: summarize(shortDefinition, 160),
        status: text ? 'published' : 'draft',
        review_pending: flags.length > 0 || !text,
        review_notes: !text
          ? 'A página no site anterior não tinha conteúdo (apenas um anúncio). Importado como rascunho para ser escrito e revisado.'
          : flags.length
            ? `Migrado do site anterior. Verificar atualidade: ${flags.join('; ')}.`
            : null,
      });
      if (text) report.terms_converted++;
      else report.terms_without_content.push(entry.url);
    } catch (err) {
      report.failures.push({ url: entry.url, reason: String(err) });
    }
  }
  for (const [key, slugs] of seenTerms) if (slugs.length > 1) report.duplicates.push({ kind: 'glossary_term', key, slugs });

  // ---------------------------------------------------------------- useful links
  const links: { section: string; group_name: string; title: string; url: string; uf: string | null; sort_order: number }[] = [];
  const parseLinks = async (page: string, section: string, defaultGroup: string) => {
    const file = join(CACHE, 'pages', page);
    if (!existsSync(file)) return;
    const $ = cheerio.load(await readFile(file, 'utf8'));
    const root = $('[data-elementor-type="wp-page"]').first();
    let group = defaultGroup;
    let uf: string | null = null;
    let order = 0;
    root.find('h2, h3, h4, p, strong, a').each((_, el) => {
      const tag = (el as { name: string }).name;
      const text = $(el).text().replace(/\s+/g, ' ').trim();
      if (/^h[2-4]$/.test(tag)) {
        if (!/^(links úteis|máxima contabilidade|certidões negativas)$/i.test(text)) group = text;
        uf = null;
        return;
      }
      if ((tag === 'p' || tag === 'strong') && /^[A-Z]{2}$/.test(text)) {
        uf = text;
        return;
      }
      if (tag !== 'a') return;
      const href = $(el).attr('href')?.trim();
      if (!href || !/^https?:\/\//.test(href) || href.includes('maximacontabilidadems.com.br') || href.includes('wa.me')) return;
      const title = text.replace(/^[-–—\s]+/, '').trim();
      if (!title) return;
      const ufFromTitle = section === 'certidoes' && group === 'Estadual' ? UF_BY_NAME[title] ?? null : null;
      links.push({ section, group_name: group, title, url: href, uf: uf ?? ufFromTitle, sort_order: order++ });
    });
  };
  await parseLinks('links.html', 'links-uteis', 'Portais e Serviços');
  await parseLinks('links-uteis.html', 'certidoes', 'Federal');
  await parseLinks('crcs-estaduais.html', 'conselhos', 'Conselhos Regionais de Contabilidade (CRC)');
  // Remove duplicidades exatas (mesma seção/grupo/URL)
  const uniqueLinks = [...new Map(links.map((l) => [`${l.section}|${l.group_name}|${l.url}`, l])).values()];
  report.useful_links = uniqueLinks.length;

  // ---------------------------------------------------------------- media & images
  report.images_found = restMedia.length;
  const media = [...usedMedia.values()];

  // ---------------------------------------------------------------- write outputs
  await writeFile(join(OUT, 'articles.json'), JSON.stringify(articles, null, 2));
  await writeFile(join(OUT, 'glossary.json'), JSON.stringify(glossary, null, 2));
  await writeFile(join(OUT, 'useful-links.json'), JSON.stringify(uniqueLinks, null, 2));
  await writeFile(join(OUT, 'media.json'), JSON.stringify({ used: media, all_legacy: restMedia.map((m) => ({ id: m.id, url: m.source_url, mime: m.mime_type, width: m.media_details?.width, height: m.media_details?.height })) }, null, 2));
  await writeFile(join(OUT, 'report.json'), JSON.stringify(report, null, 2));

  // Inventário de conteúdo
  const inventory: (string | number | null)[][] = [['tipo', 'titulo', 'url_legada', 'url_nova', 'status_migracao', 'revisao_editorial', 'observacoes']];
  for (const a of articles) inventory.push(['artigo', a.title, a.original_url, `/blog/${a.slug}`, 'extraido', a.review_pending ? 'pendente' : 'ok', a.review_notes ?? '']);
  for (const g of glossary) inventory.push(['glossario', g.title, g.original_url, `/glossario/${g.slug}`, 'extraido', g.review_pending ? 'pendente' : 'ok', g.legacy_letter && g.legacy_letter !== g.alphabet_letter ? `Letra legada ${g.legacy_letter} → ${g.alphabet_letter}` : '']);
  for (const f of report.failures) inventory.push(['falha', '', f.url, '', 'falhou', '', f.reason]);
  const pageRows: [string, string, string][] = [
    ['pagina', 'Página inicial', '/'],
    ['pagina', 'Blog', '/blog'],
    ['pagina', 'Links (portais e serviços)', '/links'],
    ['pagina', 'Links Úteis (certidões)', '/links-uteis'],
    ['pagina', "CRC's Estaduais", '/crcs-estaduais'],
    ['pagina', 'Página de Glossário', '/pagina-de-glossario'],
    ['pagina', 'Bio (selo de avaliação Trustindex)', '/bio'],
  ];
  for (const [tipo, titulo, path] of pageRows) inventory.push([tipo, titulo, `${ORIGIN}${path === '/' ? '/' : path + '/'}`, mapLegacyPath(path), 'reconstruida', 'n/a', '']);
  inventory.push(['links', `${uniqueLinks.length} links úteis, certidões e CRCs`, `${ORIGIN}/links/`, '/links-uteis', 'extraido', 'pendente', 'Verificar destinos (vários usam http://)']);
  await writeFile(join(ROOT, 'docs', 'content-inventory.csv'), csv(inventory));

  // Mapeamento de URLs legadas
  const mapping: (string | number | null)[][] = [['url_legada', 'url_nova', 'tipo', 'status_migracao', 'estrategia']];
  for (const m of manifest) {
    if (m.url.endsWith('.kml')) {
      mapping.push([m.url, '', 'kml', 'descartado', 'Arquivo gerado pelo plugin Rank Math (Local SEO); não necessário no novo site']);
      continue;
    }
    const path = new URL(m.url).pathname;
    const target = mapLegacyPath(path);
    const normalized = path.replace(/\/+$/, '') || '/';
    const strategy = !target
      ? 'sem destino — revisar'
      : target === normalized
        ? 'mesma URL (barra final removida via 308)'
        : 'redirecionamento permanente 308';
    mapping.push([m.url, target ?? '', m.type, target ? 'mapeado' : 'pendente', strategy]);
  }
  for (const extra of ['/home/', '/Home/']) mapping.push([`${ORIGIN}${extra}`, '/', 'page', 'mapeado', 'redirecionamento permanente 308']);
  await writeFile(join(ROOT, 'docs', 'legacy-url-mapping.csv'), csv(mapping));

  console.log(
    JSON.stringify(
      {
        articles: `${report.articles_converted}/${report.articles_found}`,
        terms: `${report.terms_converted}/${report.terms_found}`,
        letter_mismatches: report.terms_letter_mismatch.length,
        duplicates: report.duplicates.length,
        review_flagged: report.review_flagged,
        useful_links: report.useful_links,
        media_used: media.length,
        failures: report.failures.length,
        terms_without_content: report.terms_without_content.length,
      },
      null,
      2,
    ),
  );
}

const UF_BY_NAME: Record<string, string> = {
  Acre: 'AC', Alagoas: 'AL', Amapá: 'AP', Amazonas: 'AM', Bahia: 'BA', Ceará: 'CE', 'Distrito Federal': 'DF',
  'Espírito Santo': 'ES', Goiás: 'GO', Maranhão: 'MA', 'Mato Grosso': 'MT', 'Mato Grosso do Sul': 'MS',
  'Minas Gerais': 'MG', Pará: 'PA', Paraíba: 'PB', Paraná: 'PR', Pernambuco: 'PE', Piauí: 'PI',
  'Rio de Janeiro': 'RJ', 'Rio Grande do Norte': 'RN', 'Rio Grande do Sul': 'RS', Rondônia: 'RO',
  Roraima: 'RR', 'Santa Catarina': 'SC', 'São Paulo': 'SP', Sergipe: 'SE', Tocantins: 'TO',
};

type WpPost = {
  id: number;
  date_gmt: string;
  slug: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  categories: number[];
  featured_media: number;
};
type WpTerm = { id: number; slug: string; name: string; count: number };
type WpMedia = { id: number; source_url: string; mime_type: string; alt_text: string; media_details?: { width?: number; height?: number } };

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
