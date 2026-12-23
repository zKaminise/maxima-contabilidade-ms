import Link from 'next/link';
import { Suspense } from 'react';
import { Search } from 'lucide-react';
import { ArticleCard } from '@/components/site/article-card';
import { PageHeader } from '@/components/site/page-header';
import { Pagination } from '@/components/site/pagination';
import { getCategories, getUsedCategories, listArticles } from '@/lib/data/content';
import { buildQuery, pageParam, stringParam } from '@/lib/site/params';
import { pageMetadata } from '@/lib/site/seo';

export const metadata = pageMetadata({
  title: 'Blog',
  description: 'Artigos sobre impostos, Receita Saúde, Imposto de Renda, MEI e gestão contábil, escritos pela equipe da Máxima Contabilidade.',
  path: '/blog',
});

const PER_PAGE = 9;

export default function BlogPage({ searchParams }: PageProps<'/blog'>) {
  return (
    <>
      <PageHeader
        title="Blog"
        intro="Impostos, obrigações e gestão explicados para quem não é contador."
        breadcrumbs={[{ name: 'Blog', path: '/blog' }]}
        image="/images/banners/blog.webp"
        imagePosition="50% 60%"
      />
      <div className="container-site py-12 md:py-16">
        <Suspense fallback={<BlogSkeleton />}>
          <BlogResults searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function BlogResults({ searchParams }: { searchParams: PageProps<'/blog'>['searchParams'] }) {
  const sp = await searchParams;
  const query = stringParam(sp.busca);
  const categorySlug = stringParam(sp.categoria, 60);
  const page = pageParam(sp.pagina);
  const [categories, usedCategories] = await Promise.all([getCategories(), getUsedCategories()]);
  const category = categories.find((c) => c.slug === categorySlug);
  const { items, total } = await listArticles({ query, categoryId: category?.id, page, perPage: PER_PAGE });
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  // Na abertura do blog (sem filtro) o artigo mais novo vem em destaque.
  const featured = !query && !category && page === 1 && items.length > 1 ? items[0] : null;
  const list = featured ? items.slice(1) : items;

  return (
    <>
      <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
        <nav aria-label="Categorias">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href={`/blog${buildQuery({ busca: query })}`}
                aria-current={!category ? 'page' : undefined}
                className="inline-flex min-h-10 items-center rounded-[4px] border border-line-strong px-4 text-[0.95rem] text-ink hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
              >
                Todos
              </Link>
            </li>
            {usedCategories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/blog${buildQuery({ categoria: c.slug, busca: query })}`}
                  aria-current={category?.id === c.id ? 'page' : undefined}
                  className="inline-flex min-h-10 items-center rounded-[4px] border border-line-strong px-4 text-[0.95rem] text-ink hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <form action="/blog" method="get" role="search" className="flex w-full gap-2 lg:w-96">
          <label htmlFor="busca-blog" className="sr-only">Buscar no blog</label>
          <input id="busca-blog" name="busca" type="search" defaultValue={query} placeholder="Buscar artigos" maxLength={80} className="field" />
          {category ? <input type="hidden" name="categoria" value={category.slug} /> : null}
          <button type="submit" className="btn btn-ink">
            <Search aria-hidden size={18} />
            <span className="sr-only">Buscar</span>
          </button>
        </form>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {total === 0
          ? 'Nenhum artigo encontrado.'
          : `${total} ${total === 1 ? 'artigo' : 'artigos'}${query ? ` para “${query}”` : ''}${category ? ` em ${category.name}` : ''}`}
      </p>

      {items.length > 0 ? (
        <div className="mt-8 space-y-14">
          {featured ? <ArticleCard article={featured} headingLevel="h2" priority variant="wide" /> : null}
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a, i) => (
              <ArticleCard key={a.id} article={a} headingLevel="h2" priority={!featured && i < 3} />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-10 max-w-xl">
          <p className="text-lg">Tente outra palavra ou veja todos os artigos.</p>
          <Link href="/blog" className="btn btn-outline mt-5">Ver todos os artigos</Link>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(p) => `/blog${buildQuery({ categoria: category?.slug, busca: query, pagina: p })}`}
      />
    </>
  );
}

function BlogSkeleton() {
  return (
    <div aria-hidden className="grid animate-pulse gap-x-8 gap-y-14 pt-24 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i}>
          <div className="aspect-[16/10] bg-concrete" />
          <div className="mt-4 h-4 w-1/3 bg-line" />
          <div className="mt-3 h-6 w-5/6 bg-line" />
          <div className="mt-2 h-6 w-2/3 bg-line" />
        </div>
      ))}
    </div>
  );
}
