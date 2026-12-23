import Image from 'next/image';
import Link from 'next/link';
import type { ArticleCard as ArticleCardData } from '@/lib/data/content';
import { formatDate, readingTime } from '@/components/site/format';

/** `wide`: deitado, abre o blog. `large`: em pé e maior, abre a lista da home. `compact`: foto pequena ao lado. */
type Variant = 'default' | 'wide' | 'large' | 'compact';

const LAYOUT: Record<Variant, { article: string; cover: string; body: string; meta: string; title: string; sizes: string }> = {
  default: {
    article: 'flex flex-col',
    cover: '',
    body: '',
    meta: 'mt-4',
    title: 'mt-2 text-[1.25rem] leading-snug',
    sizes: '(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw',
  },
  wide: {
    article: 'flex flex-col lg:grid lg:grid-cols-12 lg:items-start lg:gap-10',
    cover: 'lg:col-span-7',
    body: 'lg:col-span-5',
    meta: 'mt-4 lg:mt-0',
    title: 'mt-3 text-[clamp(1.45rem,2.6vw,2.1rem)] leading-[1.12]',
    sizes: '(min-width: 1024px) 44rem, 100vw',
  },
  large: {
    article: 'flex flex-col',
    cover: '',
    body: '',
    meta: 'mt-5',
    title: 'mt-3 text-[clamp(1.45rem,2.8vw,2.3rem)] leading-[1.1]',
    sizes: '(min-width: 1024px) 44rem, 100vw',
  },
  compact: {
    article: 'grid grid-cols-[7rem_1fr] items-start gap-5 sm:grid-cols-[11rem_1fr] sm:gap-6',
    cover: '',
    body: '',
    meta: '',
    title: 'mt-2 text-[1.15rem] leading-snug sm:text-[1.25rem]',
    sizes: '(min-width: 640px) 18rem, 12rem',
  },
};

export function ArticleCard({
  article,
  headingLevel = 'h3',
  priority = false,
  variant = 'default',
}: {
  article: ArticleCardData;
  headingLevel?: 'h2' | 'h3';
  priority?: boolean;
  variant?: Variant;
}) {
  const Heading = headingLevel;
  const layout = LAYOUT[variant];
  return (
    <article className={`group relative ${layout.article}`}>
      <div className={`relative overflow-hidden bg-concrete aspect-[16/10] ${layout.cover}`}>
        {article.cover ? (
          <Image
            src={article.cover.public_url}
            alt={article.cover_alt || article.cover.alt_text || ''}
            fill
            sizes={layout.sizes}
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            priority={priority}
          />
        ) : (
          <div aria-hidden className="flex h-full items-center justify-center">
            <Image src="/images/marca/simbolo.png" alt="" width={120} height={64} className="opacity-30" />
          </div>
        )}
      </div>
      <div className={layout.body}>
        <div className={`flex flex-wrap gap-x-3 border-t-[3px] border-ink pt-3 text-sm text-muted ${layout.meta}`}>
          {article.category ? <span className="font-medium text-gold-text">{article.category.name}</span> : null}
          <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
        </div>
        <Heading className={layout.title}>
          <Link href={`/blog/${article.slug}`} className="no-underline after:absolute after:inset-0 group-hover:underline group-hover:decoration-gold group-hover:decoration-2 group-hover:underline-offset-[0.25em]">
            {article.title}
          </Link>
        </Heading>
        {article.excerpt && variant !== 'compact' ? <p className="mt-2 line-clamp-3 text-[0.98rem] text-muted">{article.excerpt}</p> : null}
        <p className="mt-3 text-sm text-muted">{readingTime(article.reading_minutes)}</p>
      </div>
    </article>
  );
}
