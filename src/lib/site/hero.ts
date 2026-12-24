/** Regras do banner da home usadas no site e no painel. */

const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Campo_Grande' });

/** Dias de hoje (em Campo Grande) até a data AAAA-MM-DD. Negativo depois dela; null se a data não existe. */
export function daysUntil(date: string, now = new Date()): number | null {
  const end = Date.parse(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(end)) return null;
  return Math.round((end - Date.parse(`${today.format(now)}T00:00:00Z`)) / 86_400_000);
}

export function countdownText(days: number): string {
  if (days <= 0) return 'É hoje';
  return days === 1 ? 'Falta 1 dia' : `Faltam ${days} dias`;
}

export const sentences = (text: string) => text.trim().split(/(?<=[.!?:])\s+/);

/**
 * Divide o título para pintar o destaque. A pontuação colada nele vai junto, para não sobrar na linha de baixo.
 * Sem destaque escolhido, vale a última frase: o título nunca fica de uma cor só quando tem duas.
 */
export function splitTitle(title: string, highlight: string): { before: string; mark: string; after: string } {
  const wanted = highlight.trim() || sentences(title).at(-1)!;
  const at = wanted ? title.toLocaleLowerCase('pt-BR')[highlight.trim() ? 'indexOf' : 'lastIndexOf'](wanted.toLocaleLowerCase('pt-BR')) : -1;
  if (at < 0) return { before: title, mark: '', after: '' };
  const end = at + wanted.length;
  const glued = /^[^\s\p{L}\p{N}]+/u.exec(title.slice(end))?.[0].length ?? 0;
  return { before: title.slice(0, at), mark: title.slice(at, end + glued), after: title.slice(end + glued) };
}
