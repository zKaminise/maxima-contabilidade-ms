import Link from 'next/link';
import { GLOSSARY_LETTERS } from '@/lib/content/text';

export function LetterNav({ counts, current }: { counts: Record<string, number>; current?: string }) {
  const letters = GLOSSARY_LETTERS.filter((l) => l !== '#' || (counts['#'] ?? 0) > 0);
  return (
    <nav aria-label="Glossário por letra">
      <ul className="flex flex-wrap gap-1 xl:flex-nowrap xl:justify-between xl:gap-0">
        <li>
          <Link
            href="/glossario"
            aria-current={!current ? 'page' : undefined}
            className="inline-flex h-11 items-center rounded-md px-3 text-[0.95rem] font-medium text-ink hover:bg-lit aria-[current=page]:bg-shade aria-[current=page]:text-white"
          >
            Todas
          </Link>
        </li>
        {letters.map((letter) => {
          const count = counts[letter] ?? 0;
          const label = letter === '#' ? 'Números e símbolos' : `Letra ${letter}`;
          return (
            <li key={letter}>
              {count > 0 ? (
                <Link
                  href={`/glossario?letra=${encodeURIComponent(letter)}`}
                  aria-current={current === letter ? 'page' : undefined}
                  aria-label={`${label}, ${count} termos`}
                  className="inline-flex size-11 items-center justify-center rounded-md font-display text-xl text-ink hover:bg-lit aria-[current=page]:bg-shade aria-[current=page]:text-white xl:w-10"
                >
                  {letter}
                </Link>
              ) : (
                <span aria-label={`${label}, sem termos`} className="inline-flex size-11 items-center justify-center font-display text-xl text-line-strong line-through decoration-1 xl:w-10">
                  {letter}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
