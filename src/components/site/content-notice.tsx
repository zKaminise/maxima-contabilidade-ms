import { formatDate } from '@/components/site/format';

/** Aviso de atualidade: conteúdo tributário muda com frequência. */
export function ContentNotice({ publishedAt, updatedAt, reviewedAt, reviewedBy }: { publishedAt: string; updatedAt?: string | null; reviewedAt?: string | null; reviewedBy?: string | null }) {
  return (
    <aside className="mt-12 max-w-[68ch] border-t-[3px] border-double border-gold pt-5 text-[0.95rem] text-muted">
      <p>
        Publicado em <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
        {reviewedAt ? (
          <>
            {' '}e revisado em <time dateTime={reviewedAt}>{formatDate(reviewedAt)}</time>
            {reviewedBy ? ` por ${reviewedBy}` : ''}
          </>
        ) : updatedAt && updatedAt.slice(0, 10) !== publishedAt.slice(0, 10) ? (
          <>
            {' '}e atualizado em <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
          </>
        ) : null}
        .
      </p>
      <p className="mt-2">
        Este conteúdo é informativo. Regras, alíquotas e prazos mudam com frequência: confirme a situação do seu caso
        com um contador antes de tomar decisões.
      </p>
    </aside>
  );
}
