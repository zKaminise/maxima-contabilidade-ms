import type { TocEntry } from '@/lib/content/analysis';

/** Sumário do artigo: aberto em telas largas, recolhível no celular. */
export function TableOfContents({ entries }: { entries: TocEntry[] }) {
  if (entries.length < 3) return null;
  const list = (
    <ol className="space-y-2 text-[0.95rem]">
      {entries.map((e) => (
        <li key={e.id} className={e.level === 3 ? 'pl-4' : undefined}>
          <a href={`#${e.id}`} className="text-muted hover:text-ink hover:underline">{e.text}</a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <details className="border-y border-line py-3 lg:hidden">
        <summary className="cursor-pointer font-semibold text-ink">Neste artigo</summary>
        <div className="mt-3">{list}</div>
      </details>
      <nav aria-label="Neste artigo" className="hidden lg:block">
        <p className="mb-3 font-semibold text-ink">Neste artigo</p>
        {list}
      </nav>
    </>
  );
}
