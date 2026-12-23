import type { Doc, DocNode } from './types';

/** Extrai o texto puro de um documento (para busca, contagem de palavras e resumo). */
export function docToPlainText(doc: Doc | DocNode | null | undefined): string {
  if (!doc) return '';
  const parts: string[] = [];
  const BLOCKS = new Set([
    'paragraph',
    'heading',
    'listItem',
    'blockquote',
    'tableCell',
    'tableHeader',
    'callout',
    'image',
  ]);
  const walk = (node: DocNode) => {
    if (node.type === 'text' && node.text) parts.push(node.text);
    else if (node.type === 'hardBreak') parts.push(' ');
    else if (node.type === 'image' && typeof node.attrs?.caption === 'string') parts.push(node.attrs.caption);
    node.content?.forEach(walk);
    if (BLOCKS.has(node.type)) parts.push('\n');
  };
  walk(doc as DocNode);
  return parts
    .join('')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

export function countWords(text: string): number {
  const words = text.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu);
  return words ? words.length : 0;
}

/** Tempo estimado de leitura em minutos (200 palavras/minuto, mínimo 1). */
export function readingMinutes(text: string, wordsPerMinute = 200): number {
  return Math.max(1, Math.round(countWords(text) / wordsPerMinute));
}

export type TocEntry = { id: string; text: string; level: number };

export function slugifyHeading(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Gera o sumário (H2/H3) com ids estáveis e únicos. */
export function buildToc(doc: Doc): TocEntry[] {
  const used = new Map<string, number>();
  const entries: TocEntry[] = [];
  for (const node of doc.content) {
    if (node.type !== 'heading') continue;
    const level = Number(node.attrs?.level ?? 2);
    const text = docToPlainText(node).trim();
    if (!text) continue;
    let id = slugifyHeading(text) || 'secao';
    const n = used.get(id) ?? 0;
    used.set(id, n + 1);
    if (n > 0) id = `${id}-${n + 1}`;
    entries.push({ id, text, level });
  }
  return entries;
}

/** Resumo automático a partir do texto (corta em fronteira de palavra). */
export function summarize(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  // Prefere terminar numa frase completa (ponto seguido de espaço e maiúscula), desde que
  // sobre pelo menos 35% do espaço: resumos lidos pelo Google e por assistentes de IA
  // ficam melhores sem reticências no meio da ideia.
  let sentenceEnd = -1;
  for (const m of clean.matchAll(/[.!?](?=\s+[A-ZÀ-Ý"“(])/g)) {
    if (m.index + 1 > max) break;
    sentenceEnd = m.index + 1;
  }
  if (sentenceEnd >= max * 0.35) return clean.slice(0, sentenceEnd);
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : cut.length).replace(/[,;:.\s]+$/, '')}…`;
}

/** O resumo não explica o termo: é só a pergunta ("O que é MEI?") ou um título solto, sem ponto final. */
export function isWeakDefinition(text: string): boolean {
  return !/[.!…]["”)]?$/.test(text.trim());
}

/**
 * Resumo do termo para listas e buscadores. Vários verbetes do site anterior têm só a pergunta no resumo;
 * nesses casos usa o primeiro parágrafo do próprio verbete.
 */
export function definitionOrFirstParagraph(definition: string, doc: Doc): string {
  if (!isWeakDefinition(definition)) return definition;
  const paragraph = doc.content
    .filter((node) => node.type === 'paragraph')
    .map((node) => docToPlainText(node))
    .find((text) => text.length >= 60 && !isWeakDefinition(text));
  return paragraph ?? definition;
}
