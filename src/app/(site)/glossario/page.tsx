import Link from 'next/link';
import { Suspense } from 'react';
import { formatNumber } from '@/components/site/format';
import { GlossarySearchForm } from '@/components/site/glossary-search-form';
import { LetterNav } from '@/components/site/letter-nav';
import { PageHeader } from '@/components/site/page-header';
import { Pagination } from '@/components/site/pagination';
import { getLetterCounts, searchGlossary } from '@/lib/data/content';
import { GLOSSARY_LETTERS } from '@/lib/content/text';
import { buildQuery, pageParam, stringParam } from '@/lib/site/params';
import { pageMetadata } from '@/lib/site/seo';

export const metadata = pageMetadata({
  title: 'Glossário contábil de A a Z',
  description:
    'Glossário de contabilidade, impostos e gestão empresarial: mais de mil termos explicados em linguagem simples pela Máxima Contabilidade.',
  path: '/glossario',
});

const PER_PAGE = 60;

export default async function GlossaryPage({ searchParams }: PageProps<'/glossario'>) {
  const counts = await getLetterCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <>
      <PageHeader
        title="Glossário contábil"
        intro={
          total > 0
            ? `${formatNumber(total)} termos de contabilidade, impostos e gestão, explicados em linguagem simples.`
            : 'Termos de contabilidade, impostos e gestão, explicados em linguagem simples.'
        }
        breadcrumbs={[{ name: 'Glossário', path: '/glossario' }]}
        image="/images/banners/glossario.webp"
        imagePosition="50% 62%"
      >
        <Suspense fallback={<GlossarySearchForm tone="navy" className="mt-8 max-w-xl" />}>
          <SearchWithValue searchParams={searchParams} />
        </Suspense>
      </PageHeader>
      <div className="container-site py-10 md:py-14">
        <Suspense
          fallback={
            <>
              <LetterNav counts={counts} />
              <ResultsSkeleton />
            </>
          }
        >
          <GlossaryResults searchParams={searchParams} counts={counts} />
        </Suspense>
      </div>
    </>
  );
}

async function SearchWithValue({ searchParams }: { searchParams: PageProps<'/glossario'>['searchParams'] }) {
  const sp = await searchParams;
  return <GlossarySearchForm tone="navy" className="mt-8 max-w-xl" defaultValue={stringParam(sp.busca)} />;
}

async function GlossaryResults({
  searchParams,
  counts,
}: {
  searchParams: PageProps<'/glossario'>['searchParams'];
  counts: Record<string, number>;
}) {
  const sp = await searchParams;
  const query = stringParam(sp.busca);
  const rawLetter = stringParam(sp.letra, 1).toUpperCase();
  const letter = GLOSSARY_LETTERS.includes(rawLetter) ? rawLetter : undefined;
  const page = pageParam(sp.pagina);
  const { items, total } = await searchGlossary({ query, letter, page, perPage: PER_PAGE });
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const heading = query
    ? `Resultados para “${query}”${letter ? ` na letra ${letter}` : ''}`
    : letter
      ? `Termos com a letra ${letter === '#' ? 'números e símbolos' : letter}`
      : 'Todos os termos';

  return (
    <>
      <LetterNav counts={counts} current={letter} />
      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
        <h2 className="text-[clamp(1.6rem,2.8vw,2.2rem)]">{heading}</h2>
        <p className="text-sm text-muted" aria-live="polite">
          {total === 0 ? 'Nenhum termo encontrado' : `${formatNumber(total)} ${total === 1 ? 'termo' : 'termos'}`}
        </p>
      </div>

      {items.length > 0 ? (
        <ul className="mt-2 grid gap-x-10 md:grid-cols-2">
          {items.map((t) => (
            <li key={t.id} className="border-b border-line">
              <Link href={`/glossario/${t.slug}`} className="group block py-5">
                <span className="font-display text-[1.25rem] leading-snug text-ink group-hover:link-double">{t.term}</span>
                {t.short_definition ? (
                  <span className="mt-1.5 line-clamp-2 block text-[0.95rem] text-muted">{t.short_definition}</span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 max-w-xl">
          <p className="text-lg">
            Não encontramos {query ? `“${query}”` : 'termos nesta letra'}. Confira a grafia, tente uma palavra mais curta
            ou navegue pelas letras.
          </p>
          <Link href="/glossario" className="btn btn-outline mt-5">Ver todos os termos</Link>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(p) => `/glossario${buildQuery({ letra: letter, busca: query, pagina: p })}`}
      />
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-hidden className="mt-10 grid animate-pulse gap-x-10 md:grid-cols-2">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="border-b border-line py-5">
          <div className="h-6 w-1/2 bg-line" />
          <div className="mt-2 h-4 w-5/6 bg-line" />
        </div>
      ))}
    </div>
  );
}
