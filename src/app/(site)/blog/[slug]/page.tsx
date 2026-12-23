import Image from 'next/image';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ArticleCard } from '@/components/site/article-card';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ContactBand } from '@/components/site/contact-band';
import { ContentNotice } from '@/components/site/content-notice';
import { formatDate, readingTime } from '@/components/site/format';
import { JsonLd } from '@/components/site/json-ld';
import { TableOfContents } from '@/components/site/toc';
import { RichText } from '@/components/content/rich-text';
import { buildToc } from '@/lib/content/analysis';
import { getArticle, getArticleSlugs, getRelatedArticles } from '@/lib/data/content';
import { findRedirect } from '@/lib/data/redirects';
import { SITE_NAME, absoluteUrl, pageMetadata } from '@/lib/site/seo';
import { getSiteSettings } from '@/lib/site/settings';
import { summarize } from '@/lib/content/analysis';

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  // Cache Components exige ao menos um parâmetro; sem artigos, gera só a página 404.
  return slugs.length ? slugs.map(({ slug }) => ({ slug })) : [{ slug: 'nenhum-artigo' }];
}

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'Artigo não encontrado', robots: { index: false } };
  return pageMetadata({
    title: article.seo_title || article.title,
    description: summarize(article.seo_description || article.excerpt, 160),
    path: `/blog/${article.slug}`,
    image: article.cover?.public_url,
    type: 'article',
    publishedTime: article.published_at,
    modifiedTime: article.updated_at,
  });
}

export default function ArticlePage({ params }: PageProps<'/blog/[slug]'>) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: { params: PageProps<'/blog/[slug]'>['params'] }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) {
    const target = await findRedirect(`/blog/${slug}`);
    if (target) (target.status === 301 || target.status === 308 ? permanentRedirect : redirect)(target.to);
    notFound();
  }
  const [settings, related] = await Promise.all([
    getSiteSettings(),
    getRelatedArticles(article.id, article.category?.id ?? null, 3),
  ]);
  const toc = buildToc(article.content_json);

  return (
    <>
      <article>
        <header className="container-site pt-8">
          <Breadcrumbs
            items={[
              { name: 'Blog', path: '/blog' },
              ...(article.category ? [{ name: article.category.name, path: `/blog?categoria=${article.category.slug}` }] : []),
              { name: article.title, path: `/blog/${article.slug}` },
            ]}
          />
          <div className="mt-8 max-w-4xl">
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem] text-muted">
              {article.category ? (
                <Link href={`/blog?categoria=${article.category.slug}`} className="font-semibold text-gold-text hover:underline">
                  {article.category.name}
                </Link>
              ) : null}
              <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
              <span>{readingTime(article.reading_minutes)}</span>
            </p>
            <h1 className="mt-4 text-[clamp(2.1rem,4.8vw,3.6rem)] leading-[1.08]">{article.title}</h1>
            {article.subtitle || article.excerpt ? (
              <p className="mt-5 max-w-3xl text-[1.25rem] leading-relaxed text-text">{article.subtitle || article.excerpt}</p>
            ) : null}
            <p className="mt-6 text-[0.95rem] text-muted">
              Por {article.author_name || settings.company.trade_name}
            </p>
          </div>
        </header>

        <div className="container-site grid gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
          <aside className="lg:sticky lg:top-28 lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:self-start">
            <TableOfContents entries={toc} />
          </aside>
          <div className="lg:col-span-8 lg:row-start-1">
            {/* A capa entra inteira na coluna de leitura: várias têm texto e logo que não podem ser cortados. */}
            {article.cover ? (
              <Image
                src={article.cover.public_url}
                alt={article.cover_alt || article.cover.alt_text || ''}
                width={article.cover.width ?? 1600}
                height={article.cover.height ?? 900}
                priority
                sizes="(min-width: 1024px) 50rem, 100vw"
                className="mb-10 h-auto w-full"
              />
            ) : null}
            <RichText doc={article.content_json} />
            <ContentNotice
              publishedAt={article.published_at}
              updatedAt={article.updated_at}
              reviewedAt={article.last_reviewed_at}
              reviewedBy={article.reviewed_by}
            />
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section aria-labelledby="relacionados" className="border-t border-line">
          <div className="container-site py-14 md:py-16">
            <h2 id="relacionados" className="text-[clamp(1.7rem,3vw,2.3rem)]">Continue lendo</h2>
            <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ContactBand settings={settings} title="Ficou com alguma dúvida?" text="Fale com um contador da Máxima sobre o seu caso." />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: article.title,
          description: article.seo_description || article.excerpt,
          datePublished: article.published_at,
          dateModified: article.updated_at,
          inLanguage: 'pt-BR',
          mainEntityOfPage: absoluteUrl(`/blog/${article.slug}`),
          image: article.cover ? [article.cover.public_url] : undefined,
          author: article.author_name
            ? { '@type': 'Person', name: article.author_name }
            : { '@type': 'Organization', name: SITE_NAME, '@id': absoluteUrl('/#organizacao') },
          publisher: { '@id': absoluteUrl('/#organizacao') },
          articleSection: article.category?.name,
        }}
      />
    </>
  );
}

function ArticleSkeleton() {
  return (
    <div aria-hidden className="container-site animate-pulse pt-16">
      <div className="h-4 w-48 bg-line" />
      <div className="mt-8 h-12 max-w-3xl bg-line" />
      <div className="mt-3 h-12 max-w-2xl bg-line" />
      <div className="mt-10 aspect-[21/9] bg-concrete" />
    </div>
  );
}
