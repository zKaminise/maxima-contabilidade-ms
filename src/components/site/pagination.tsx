import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Paginação com links reais (funciona sem JavaScript e é rastreável). */
export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const pages = new Set([1, totalPages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= totalPages));
  const list = [...pages].sort((a, b) => a - b);
  return (
    <nav aria-label="Paginação" className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-6">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className="btn btn-outline btn-sm" rel="prev">
          <ChevronLeft aria-hidden size={16} /> Anterior
        </Link>
      ) : (
        <span />
      )}
      <ol className="hidden items-center gap-1 sm:flex">
        {list.map((p, i) => (
          <li key={p} className="flex items-center gap-1">
            {i > 0 && p - list[i - 1] > 1 ? <span aria-hidden className="px-1 text-muted">…</span> : null}
            {p === page ? (
              <span aria-current="page" className="inline-flex size-10 items-center justify-center rounded-md bg-ink font-semibold text-white">{p}</span>
            ) : (
              <Link href={hrefFor(p)} className="inline-flex size-10 items-center justify-center rounded-md text-ink hover:bg-lilac" aria-label={`Página ${p}`}>
                {p}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <span className="text-sm text-muted sm:hidden">Página {page} de {totalPages}</span>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className="btn btn-outline btn-sm" rel="next">
          Próxima <ChevronRight aria-hidden size={16} />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
