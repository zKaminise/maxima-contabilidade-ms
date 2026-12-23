import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ContactBand } from '@/components/site/contact-band';
import { ContentNotice } from '@/components/site/content-notice';
import { GlossarySearchForm } from '@/components/site/glossary-search-form';
import { JsonLd } from '@/components/site/json-ld';
import { RichText } from '@/components/content/rich-text';
import { getRelatedTerms, getTerm, getTermSlugs } from '@/lib/data/content';
import { findRedirect } from '@/lib/data/redirects';
import { absoluteUrl, pageMetadata } from '@/lib/site/seo';
import { getSiteSettings } from '@/lib/site/settings';
import { definitionOrFirstParagraph, isWeakDefinition, summarize } from '@/lib/content/analysis';

export async function generateStaticParams() {
  const slugs = await getTermSlugs();
  return slugs.length ? slugs.map(({ slug }) => ({ slug })) : [{ slug: 'nenhum-termo' }];
}

export async function generateMetadata({ params }: PageProps<'/glossario/[slug]'>) {
  const { slug } = await params;
  const term = await getTerm(slug);
  if (!term) return { title: 'Termo não encontrado', robots: { index: false } };
  return pageMetadata({
    title: term.seo_title || term.title,
    description: summarize(term.seo_description || definitionOrFirstParagraph(term.short_definition, term.content_json), 160),
    path: `/glossario/${term.slug}`,
    type: 'article',
    publishedTime: term.published_at,
    modifiedTime: term.updated_at,
  });
}

export default function TermPage({ params }: PageProps<'/glossario/[slug]'>) {
  return (
    <Suspense fallback={<TermSkeleton />}>
      <Term params={params} />
    </Suspense>
  );
}

async function Term({ params }: { params: PageProps<'/glossario/[slug]'>['params'] }) {
  const { slug } = await params;
  const term = await getTerm(slug);
  if (!term) {
    const target = await findRedirect(`/glossario/${slug}`);
    if (target) (target.status === 301 || target.status === 308 ? permanentRedirect : redirect)(target.to);
    notFound();
  }
  const [settings, related] = await Promise.all([getSiteSettings(), getRelatedTerms(term.id, term.alphabet_letter)]);
  const letterHref = `/glossario?letra=${encodeURIComponent(term.alphabet_letter)}`;

  return (
    <>
      <article className="container-site grid gap-12 pb-16 pt-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Breadcrumbs
            items={[
              { name: 'Glossário', path: '/glossario' },
              { name: `Letra ${term.alphabet_letter}`, path: letterHref },
              { name: term.term, path: `/glossario/${term.slug}` },
            ]}
          />
          <p className="mt-10 font-display text-[clamp(3.5rem,8vw,5.5rem)] leading-none text-gold" aria-hidden>
            {term.alphabet_letter}
          </p>
          <h1 className="mt-4 text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.1]">{term.title}</h1>
          {term.synonyms.length > 0 ? (
            <p className="mt-3 text-muted">Também conhecido como: {term.synonyms.join(', ')}</p>
          ) : null}

          {term.short_definition && !isWeakDefinition(term.short_definition) ? (
            <div className="mt-8 max-w-[68ch] border-t-[3px] border-ink bg-concrete-soft px-6 py-5">
              <p className="text-sm font-semibold text-ink">Em resumo</p>
              <p className="mt-2 text-[1.25rem] leading-relaxed text-text">{term.short_definition}</p>
            </div>
          ) : null}

          <RichText doc={term.content_json} className="mt-10" />
          <ContentNotice
            publishedAt={term.published_at}
            updatedAt={term.updated_at}
            reviewedAt={term.last_reviewed_at}
            reviewedBy={term.reviewed_by}
          />
        </div>

        <aside className="space-y-10 lg:col-span-4 lg:pt-24">
          <GlossarySearchForm />
          {related.length > 0 ? (
            <section aria-labelledby="relacionados">
              <h2 id="relacionados" className="text-2xl">Termos relacionados</h2>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {related.map((t) => (
                  <li key={t.id}>
                    <Link href={`/glossario/${t.slug}`} className="block py-3 font-display text-lg text-ink hover:link-double">
                      {t.term}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <Link href={letterHref} className="link-double inline-block font-semibold text-ink">
            Ver todos os termos com {term.alphabet_letter}
          </Link>
        </aside>
      </article>

      <ContactBand settings={settings} title="Precisa aplicar isso na sua empresa?" text="Fale com um contador da Máxima e tire a dúvida sobre o seu caso." />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'DefinedTerm',
          name: term.term,
          description: definitionOrFirstParagraph(term.short_definition, term.content_json),
          url: absoluteUrl(`/glossario/${term.slug}`),
          inDefinedTermSet: {
            '@type': 'DefinedTermSet',
            name: 'Glossário contábil da Máxima Contabilidade',
            url: absoluteUrl('/glossario'),
          },
        }}
      />
    </>
  );
}

function TermSkeleton() {
  return (
    <div aria-hidden className="container-site animate-pulse pt-16">
      <div className="h-4 w-48 bg-line" />
      <div className="mt-12 h-16 w-16 bg-line" />
      <div className="mt-6 h-12 max-w-2xl bg-line" />
      <div className="mt-8 h-28 max-w-2xl bg-concrete" />
    </div>
  );
}
