/**
 * Situação da revisão de um artigo ou termo. Não há coluna própria: "pode excluir" é a marca de revisão
 * (`review_pending`) com as notas internas começando por `REMOVE_MARK`. Só a equipe vê esses campos.
 */
export const REMOVE_MARK = 'PODE EXCLUIR';
const REVIEW_MARK = 'REVISAR';

export type ReviewSituation = 'ok' | 'revisar' | 'excluir';

export function reviewSituation(pending: boolean, notes: string | null | undefined): ReviewSituation {
  if (!pending) return 'ok';
  return (notes ?? '').startsWith(REMOVE_MARK) ? 'excluir' : 'revisar';
}

/** Observação sem a marca da primeira linha, como a equipe lê e edita. */
export function reviewText(notes: string | null | undefined): string {
  const text = notes ?? '';
  for (const mark of [REMOVE_MARK, REVIEW_MARK]) {
    if (text.startsWith(mark)) return text.slice(mark.length).replace(/^\s*\n?/, '');
  }
  return text;
}

/** Junta a situação escolhida e o texto no formato gravado no banco. */
export function composeReview(situation: ReviewSituation, text: string): { review_pending: boolean; review_notes: string } {
  return {
    review_pending: situation !== 'ok',
    review_notes: situation === 'excluir' ? `${REMOVE_MARK}\n${text}` : text,
  };
}

const YEAR_MS = 365 * 86_400_000;

type Dated = { title: string; published_at: string | null; original_published_at: string | null; last_reviewed_at: string | null };

/** Por que um artigo publicado parece velho, ou null se estiver em dia. */
export function outdatedReason(article: Dated, now: Date): string | null {
  const reviewed = article.last_reviewed_at ? new Date(article.last_reviewed_at).getTime() : 0;
  if (now.getTime() - reviewed < YEAR_MS) return null;
  const years = [...article.title.matchAll(/\b20\d{2}\b/g)].map((m) => Number(m[0]));
  if (years.length && Math.max(...years) < now.getUTCFullYear()) return `fala de ${Math.max(...years)} no título`;
  const date = article.original_published_at ?? article.published_at;
  if (!date) return null;
  const months = Math.floor((now.getTime() - new Date(date).getTime()) / (YEAR_MS / 12));
  return months >= 12 ? `publicado há ${months} meses` : null;
}
