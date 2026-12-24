import { docToPlainText, readingMinutes } from '@/lib/content/analysis';
import { sanitizeDoc } from '@/lib/content/sanitize';
import { slugify } from '@/lib/content/text';
import type { DocNode } from '@/lib/content/types';
import type { NewsItem } from './sources';

/** O que a IA devolve: só texto. Links, HTML e imagens nunca vêm dela. */
export type Draft = {
  title: string;
  excerpt: string;
  seo_title: string;
  seo_description: string;
  /** Código de uma foto de COVERS. A IA só escolhe da lista, nunca manda imagem. */
  capa?: string;
  blocks: { type: 'titulo' | 'paragrafo' | 'lista'; text: string; items: string[] }[];
};

const clean = (s: string) => s.replace(/\*\*|__|^#+\s*/g, '').replace(/\s+/g, ' ').trim();

/** Corta em palavra inteira. */
export function clip(text: string, max: number): string {
  const t = clean(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 1)).replace(/[,;:.\s]+$/, '')}…`;
}

const text = (value: string, link?: string): DocNode => ({ type: 'text', text: value, ...(link ? { marks: [{ type: 'link', attrs: { href: link } }] } : {}) }) as DocNode;
const paragraph = (...content: DocNode[]): DocNode => ({ type: 'paragraph', content });

export const dayFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Campo_Grande' });
const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Campo_Grande' });

/** Monta os dados do artigo no formato do painel, já com a fonte citada no fim do texto. */
export function toArticleData(draft: Draft, item: NewsItem, categoryId: string | null, now: Date) {
  const nodes: DocNode[] = [];
  // Subtítulo colado no título da página não ajuda: o texto começa pelo primeiro parágrafo.
  const first = draft.blocks.findIndex((b) => b.type !== 'titulo');
  for (const b of draft.blocks.slice(Math.max(first, 0))) {
    // A IA às vezes põe a lista dentro de um parágrafo, ou a frase de abertura dentro da lista: nada se perde.
    const last = nodes.at(-1);
    const introduced = b.type === 'lista' && last?.type === 'paragraph' && docToPlainText({ type: 'doc', content: [last] }).trim().endsWith(':');
    if (clean(b.text) && !introduced) nodes.push(b.type === 'titulo' ? { type: 'heading', attrs: { level: 2 }, content: [text(clean(b.text))] } : paragraph(text(clean(b.text))));
    const items = b.items.map(clean).filter(Boolean);
    if (items.length) nodes.push({ type: 'bulletList', content: items.map((i) => ({ type: 'listItem', content: [paragraph(text(i))] })) });
  }
  nodes.push(paragraph(text('Fonte: '), text(`${item.source}, ${dayFormat.format(new Date(item.publishedAt))}`, item.url), text('.')));
  const doc = sanitizeDoc({ type: 'doc', content: nodes });
  const plain = docToPlainText(doc);
  const title = clip(draft.title, 140);
  return {
    title,
    slug: slugify(title, 150) || 'noticia',
    excerpt: clip(draft.excerpt, 300),
    seo_title: clip(draft.seo_title || draft.title, 60),
    seo_description: clip(draft.seo_description || draft.excerpt, 160),
    content_json: doc,
    content_text: plain,
    reading_minutes: readingMinutes(plain),
    category_id: categoryId,
    references: [{ title: item.title, url: item.url, institution: item.source, accessed_at: isoDay.format(now), published_at: isoDay.format(new Date(item.publishedAt)) }],
  };
}

export function draftText(d: Draft): string {
  return [d.title, d.excerpt, d.seo_title, d.seo_description, ...d.blocks.flatMap((b) => [b.text, ...b.items])].map(clean).filter(Boolean).join('\n');
}

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "R$ 1.743,00", "1.743" e "1743" são o mesmo número. */
function numbersIn(value: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const [raw] of value.matchAll(/\d+(?:[.,]\d+)*/g)) {
    const noThousands = raw.replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.');
    const n = Number(noThousands);
    found.set(Number.isFinite(n) ? String(n) : noThousands, raw);
  }
  return found;
}

/**
 * Números do artigo que não aparecem na notícia. É a trava contra valor, prazo ou
 * percentual inventado: em contabilidade, um número errado é o pior erro possível.
 */
export function unsupportedNumbers(article: string, source: string): string[] {
  const known = new Set(numbersIn(source).keys());
  const lower = source.toLowerCase();
  MONTHS.forEach((m, i) => {
    if (lower.includes(m)) known.add(String(i + 1));
  });
  return [...numbersIn(article)].filter(([n]) => !known.has(n)).map(([, raw]) => raw);
}

const words = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) ?? [];

/** Nomes oficiais ("Contribuição sobre Bens e Serviços") contam como uma palavra só: não há outro jeito de escrever. */
const NAMES = /\p{Lu}[\p{L}\d]*(?:\s+(?:(?:de|da|do|das|dos|e|sobre)\s+)?\p{Lu}[\p{L}\d]*)+/gu;
/** Valores, datas e números também: o artigo tem que repetir igual. */
const FIGURES = /(?:R\$\s*)?\d[\d.,/]*(?:\s*%)?/g;
const flat = (s: string) => s.replace(NAMES, (n) => n.replace(/\s+/g, '')).replace(FIGURES, ' ');

/** Trecho igual ao da notícia, com `min` palavras seguidas fora nomes oficiais e números. Vazio = texto próprio. */
export function copiedPassage(article: string, source: string, min = 18): string {
  const src = words(flat(source));
  const grams = new Set<string>();
  for (let i = 0; i + min <= src.length; i++) grams.add(src.slice(i, i + min).join(' '));
  for (const line of article.split('\n')) {
    const w = words(flat(line));
    for (let i = 0; i + min <= w.length; i++) {
      const gram = w.slice(i, i + min).join(' ');
      if (grams.has(gram)) return gram;
    }
  }
  return '';
}

/** Problemas que uma pessoa precisa olhar antes de publicar. */
export function checkDraft(draft: Draft, source: string): string[] {
  const body = draftText(draft);
  const problems: string[] = [];
  const numbers = unsupportedNumbers(body, source);
  if (numbers.length) problems.push(`números que não estão na notícia: ${numbers.slice(0, 8).join(', ')}`);
  const copied = copiedPassage(body, source);
  if (copied) problems.push(`trecho igual ao da notícia: “${copied}”`);
  const has = (b?: Draft['blocks'][number]) => !!b?.items.some((i) => clean(i));
  const dangling = draft.blocks.find((b, i) => clean(b.text).endsWith(':') && !has(b) && !has(draft.blocks[i + 1]));
  if (dangling) problems.push(`falta a lista depois de “${clean(dangling.text).slice(-60)}”`);
  if (/\b(?:a|na|esta|desta) (?:notícia|matéria|reportagem)\b/i.test(body)) problems.push('o texto fala em “a notícia” em vez de citar o órgão');
  return problems;
}
