import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { JsonLd } from '@/components/site/json-ld';
import { breadcrumbJsonLd } from '@/lib/site/seo';

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const all = [{ name: 'Início', path: '/' }, ...items];
  return (
    <>
      <nav aria-label="Trilha de navegação" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {all.map((item, i) => {
            const last = i === all.length - 1;
            return (
              <li key={item.path} className="flex items-center gap-1.5">
                {last ? (
                  <span aria-current="page" className="line-clamp-1">{item.name}</span>
                ) : (
                  <>
                    <Link href={item.path} className="inline-flex min-h-6 items-center hover:text-ink hover:underline">{item.name}</Link>
                    <ChevronRight aria-hidden size={14} className="text-line-strong" />
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}
