import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { JsonLd } from '@/components/site/json-ld';
import { breadcrumbJsonLd } from '@/lib/site/seo';

export function Breadcrumbs({ items, onDark = false }: { items: { name: string; path: string }[]; onDark?: boolean }) {
  const all = [{ name: 'Início', path: '/' }, ...items];
  return (
    <>
      <nav aria-label="Trilha de navegação" className={`text-sm ${onDark ? 'text-on-navy-muted' : 'text-muted'}`}>
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {all.map((item, i) => {
            const last = i === all.length - 1;
            return (
              <li key={item.path} className="flex items-center gap-1.5">
                {last ? (
                  <span aria-current="page" className="line-clamp-1">{item.name}</span>
                ) : (
                  <>
                    <Link href={item.path} className={`inline-flex min-h-6 items-center hover:underline ${onDark ? 'hover:text-on-navy' : 'hover:text-ink'}`}>{item.name}</Link>
                    <ChevronRight aria-hidden size={14} className={onDark ? 'text-on-navy-muted' : 'text-line-strong'} />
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
