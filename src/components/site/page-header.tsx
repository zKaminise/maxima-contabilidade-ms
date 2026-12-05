import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/site/breadcrumbs';

/** Cabeçalho das páginas internas: trilha, título e introdução, alinhados à esquerda. */
export function PageHeader({
  title,
  intro,
  breadcrumbs,
  children,
  tone = 'lilac',
}: {
  title: ReactNode;
  intro?: ReactNode;
  breadcrumbs: { name: string; path: string }[];
  children?: ReactNode;
  tone?: 'lilac' | 'plain';
}) {
  return (
    <div className={tone === 'lilac' ? 'bg-lilac' : undefined}>
      <div className="container-site pb-12 pt-8 md:pb-16 md:pt-10">
        <Breadcrumbs items={breadcrumbs} />
        <h1 className="mt-6 max-w-4xl text-[clamp(2.1rem,4.6vw,3.4rem)]">{title}</h1>
        {intro ? <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</div> : null}
        {children}
      </div>
    </div>
  );
}
