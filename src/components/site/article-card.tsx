import Image from 'next/image';
import Link from 'next/link';
import type { ArticleCard as ArticleCardData } from '@/lib/data/content';
import { formatDate, readingTime } from '@/components/site/format';

export function ArticleCard({ article, headingLevel = 'h3', priority = false, featured = false }: { article: ArticleCardData; headingLevel?: 'h2' | 'h3'; priority?: boolean; /** Deitado e maior, para abrir a lista do blog. */ featured?: boolean }) {
  const Heading = headingLevel;
  return (
    <article className={`group relative flex flex-col ${featured ? 'lg:grid lg:grid-cols-12 lg:items-start lg:gap-10' : ''}`}>
      <div className={`relative aspect-[16/10] overflow-hidden bg-concrete ${featured ? 'lg:col-span-7' : ''}`}>
        {article.cover ? (
          <Image
            src={article.cover.public_url}
            alt={article.cover_alt || article.cover.alt_text || ''}
            fill
            sizes={featured ? '(min-width: 1024px) 44rem, 100vw' : '(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw'}
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            priority={priority}
          />
        ) : (
          <div aria-hidden className="flex h-full items-center justify-center">
            <Image src="/images/marca/simbolo.png" alt="" width={120} height={64} className="opacity-30" />
          </div>
        )}
      </div>
      <div className={featured ? 'lg:col-span-5' : 'contents'}>
        <div className={`mt-4 flex flex-wrap gap-x-3 border-t-[3px] border-ink pt-3 text-sm text-muted ${featured ? 'lg:mt-0' : ''}`}>
          {article.category ? <span className="font-medium text-gold-text">{article.category.name}</span> : null}
          <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
        </div>
        <Heading className={featured ? 'mt-3 text-[clamp(1.45rem,2.6vw,2.1rem)] leading-[1.12]' : 'mt-2 text-[1.25rem] leading-snug'}>
          <Link href={`/blog/${article.slug}`} className="no-underline after:absolute after:inset-0 group-hover:underline group-hover:decoration-gold group-hover:decoration-2 group-hover:underline-offset-[0.25em]">
            {article.title}
          </Link>
        </Heading>
        {article.excerpt ? <p className="mt-2 line-clamp-3 text-[0.98rem] text-muted">{article.excerpt}</p> : null}
        <p className="mt-3 text-sm text-muted">{readingTime(article.reading_minutes)}</p>
      </div>
    </article>
  );
}
