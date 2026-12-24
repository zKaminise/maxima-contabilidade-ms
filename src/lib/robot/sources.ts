import { load } from 'cheerio';

/**
 * Fontes do robô do blog. Só entram órgãos oficiais e entidades que oferecem um canal
 * de notícias aberto (RSS) e não bloqueiam robôs. Portais comerciais ficam de fora: os
 * termos do contadores.cnt.br, por exemplo, proíbem copiar ou guardar o conteúdo.
 */
export type Source = { name: string; feed: string; hosts: string[]; /** Onde fica o texto na página, quando o canal só traz o resumo. */ body?: string };

export const SOURCES: Source[] = [
  {
    name: 'Receita Federal',
    feed: 'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/ultimas-noticias/RSS',
    hosts: ['www.gov.br'],
    body: '#parent-fieldname-text, #content-core',
  },
  { name: 'Comitê Gestor do IBS', feed: 'https://cgibs.gov.br/rss', hosts: ['cgibs.gov.br', 'www.cgibs.gov.br'], body: 'article' },
  { name: 'Agência Sebrae', feed: 'https://agenciasebrae.com.br/feed/', hosts: ['agenciasebrae.com.br'] },
  { name: 'Agência Brasil', feed: 'https://agenciabrasil.ebc.com.br/rss/economia/feed.xml', hosts: ['agenciabrasil.ebc.com.br'] },
  { name: 'Conselho Federal de Contabilidade', feed: 'https://cfc.org.br/feed/', hosts: ['cfc.org.br'] },
];

export type NewsItem = {
  url: string;
  title: string;
  source: string;
  publishedAt: string;
  summary: string;
  /** Texto completo, quando o próprio canal já traz. */
  text: string;
};

const USER_AGENT = 'MaximaContabilidadeBot/1.0';
const MAX_BYTES = 3_000_000;
/** Notícia mais velha que isso não vira sugestão. */
export const MAX_AGE_DAYS = 5;
/** Abaixo disso não há fatos suficientes para escrever sem inventar. */
export const MIN_SOURCE_CHARS = 700;
const MAX_SOURCE_CHARS = 14_000;

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

/** HTML vira texto simples, com um parágrafo por linha e sem os blocos "leia também". */
export function htmlToText(html: string, selector?: string): string {
  const $ = load(html);
  const root = selector ? $(selector).first() : $('body');
  root.find('script, style, noscript, figure, img, iframe, form, nav, button').remove();
  root.find('h2, h3, h4').each((_, el) => {
    if (/not[ií]cias relacionadas|leia (tamb[eé]m|mais)|veja tamb[eé]m/i.test($(el).text())) {
      $(el).next('ul').remove();
      $(el).remove();
    }
  });
  root.find('p, li, h1, h2, h3, h4, br, tr, div').each((_, el) => {
    $(el).append('\n');
  });
  return root
    .text()
    .split('\n')
    .map(oneLine)
    .filter(Boolean)
    .join('\n')
    .slice(0, MAX_SOURCE_CHARS);
}

function cleanUrl(raw: string, hosts: string[]): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== 'https:' || !hosts.includes(url.hostname)) return null;
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
}

/** Lê RSS 2.0 e RSS 1.0 (RDF). Descarta item sem data, velho ou que aponte para outro site. */
export function parseFeed(xml: string, source: Source, now: Date): NewsItem[] {
  const $ = load(xml, { xml: true });
  const oldest = now.getTime() - MAX_AGE_DAYS * 86_400_000;
  const items: NewsItem[] = [];
  $('item').each((_, el) => {
    const field = (name: string) => $(el).children(name).first().text();
    const url = cleanUrl(field('link'), source.hosts);
    const title = oneLine(field('title')).slice(0, 300);
    const date = new Date(field('pubDate') || field('dc\\:date'));
    if (!url || !title || Number.isNaN(date.getTime()) || date.getTime() < oldest || date.getTime() > now.getTime() + 86_400_000) return;
    const full = htmlToText(field('content\\:encoded') || field('description'));
    items.push({ url, title, source: source.name, publishedAt: date.toISOString(), summary: oneLine(full).slice(0, 300), text: full });
  });
  return items;
}

async function fetchText(url: string, hosts: string[]): Promise<string> {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(12_000), cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (!hosts.includes(new URL(res.url).hostname)) throw new Error('redirecionou para outro site');
  const text = await res.text();
  if (text.length > MAX_BYTES) throw new Error('página grande demais');
  return text;
}

/** Busca todas as fontes ao mesmo tempo. Uma fonte fora do ar não derruba as outras. */
export async function fetchNews(now = new Date()): Promise<{ items: NewsItem[]; failed: string[] }> {
  const results = await Promise.allSettled(SOURCES.map(async (s) => parseFeed(await fetchText(s.feed, s.hosts), s, now)));
  const items = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
  const failed = SOURCES.filter((_, i) => results[i].status === 'rejected').map((s) => s.name);
  const seen = new Set<string>();
  return {
    items: items.filter((i) => !seen.has(i.url) && seen.add(i.url)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    failed,
  };
}

/** Texto completo da notícia: do próprio canal ou, se ele só traz o resumo, da página. */
export async function fetchFullText(item: NewsItem): Promise<string> {
  const source = SOURCES.find((s) => s.name === item.source);
  if (!source?.body) return item.text;
  return htmlToText(await fetchText(item.url, source.hosts), source.body);
}
