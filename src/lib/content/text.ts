/** Utilitários de texto compartilhados entre o painel, o site e a migração. */

export function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Normalização usada em busca e ordenação: sem acentos, minúsculas, espaços simples. */
export function normalizeForSearch(value: string): string {
  return stripAccents(value).toLowerCase().replace(/\s+/g, ' ').trim();
}

export function slugify(value: string, maxLength = 120): string {
  const slug = stripAccents(value)
    .toLowerCase()
    .replace(/&/g, ' e ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
  if (slug.length <= maxLength) return slug;
  const cut = slug.slice(0, maxLength);
  return cut.slice(0, cut.lastIndexOf('-') > maxLength * 0.6 ? cut.lastIndexOf('-') : maxLength).replace(/-+$/, '');
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const QUESTION_PREFIX =
  /^(?:\s*(?:o|a|os|as)\s+)?(?:que\s+(?:é|e|são|sao|significa|significam|seria|quer\s+dizer|faz|fazem)|qual\s+(?:é|e)|quais\s+(?:são|sao)|como\s+funciona(?:m)?|como\s+\p{L}+(?:ar|er|ir)\s+|para\s+que\s+serve(?:m)?)\s*(?:(?:o|a|os|as|um|uma)\s+)?/iu;

/**
 * Extrai o nome canônico de um título público em forma de pergunta.
 * "O que é ativo diferido?" → "Ativo diferido"
 * "O que são métodos de avaliação patrimonial?" → "Métodos de avaliação patrimonial"
 */
export function canonicalTermFromTitle(title: string): string {
  let term = title.replace(/\s+/g, ' ').trim();
  const stripped = term.replace(QUESTION_PREFIX, '');
  if (stripped && stripped !== term) term = stripped;
  term = term.replace(/[?¿!.:;\s]+$/g, '').trim();
  if (!term) return title.trim();
  // Preserva siglas (ex.: "DIRF", "eSocial"); capitaliza apenas a primeira letra minúscula.
  return term.charAt(0).toLocaleUpperCase('pt-BR') + term.slice(1);
}

/** Letra do glossário a partir do nome canônico: A–Z ou "#" para números e símbolos. */
export function letterForTerm(term: string): string {
  const first = stripAccents(term.trim()).charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : '#';
}

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const GLOSSARY_LETTERS = [...ALPHABET, '#'];
