import Image from 'next/image';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { Cobogo, SunLight } from '@/components/site/cobogo';

/**
 * Cabeçalho das páginas internas: trilha, título e introdução sobre o concreto, com a luz da treliça ao fundo e,
 * em telas largas, um painel com a equipe vista através do cobogó (as aberturas são janelas, não estampa).
 */
export function PageHeader({
  title,
  intro,
  breadcrumbs,
  children,
  tone = 'lilac',
  photo = '/images/equipe/equipe-recepcao.webp',
}: {
  title: ReactNode;
  intro?: ReactNode;
  breadcrumbs: { name: string; path: string }[];
  children?: ReactNode;
  /** `lilac` (nome mantido por compatibilidade): faixa de concreto com treliça. `plain`: só o fundo do papel. */
  tone?: 'lilac' | 'plain';
  /** Foto da equipe vista através do cobogó (decorativa). */
  photo?: string;
}) {
  if (tone === 'plain') {
    return (
      <div className="container-site pb-10 pt-8 md:pb-14 md:pt-10">
        <Breadcrumbs items={breadcrumbs} />
        <h1 className="mt-6 max-w-4xl text-[clamp(2.1rem,4.4vw,3.5rem)]">{title}</h1>
        {intro ? <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</div> : null}
        {children}
      </div>
    );
  }
  return (
    <div className="relative isolate overflow-hidden border-b-[3px] border-ink bg-concrete">
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <SunLight />
      </div>
      {/* Painel da direita: uma coluna de cobogó (o brise) ao lado da foto da equipe. A treliça nunca passa por
          cima da foto, para não cortar rostos. */}
      <div aria-hidden className="absolute inset-y-0 right-0 -z-10 hidden bg-shade lg:flex lg:w-[18rem] xl:w-[22rem]">
        <div className="w-[5rem] shrink-0 border-r-[3px] border-sun xl:w-[6rem]">
          <Cobogo name="cabecalho" cols={1} rows={12} />
        </div>
        <div className="relative flex-1">
          <Image src={photo} alt="" fill sizes="(min-width: 1280px) 16rem, 13rem" className="object-cover object-[50%_28%]" />
        </div>
      </div>
      <div className="container-site pb-12 pt-8 md:pb-16 md:pt-10 lg:pr-[calc(18rem-var(--gutter)+2.5rem)] xl:pr-[calc(22rem-var(--gutter)+2.5rem)]">
        <Breadcrumbs items={breadcrumbs} />
        <h1 className="mt-6 max-w-4xl text-[clamp(2.1rem,4.4vw,3.5rem)]">{title}</h1>
        {intro ? <div className="mt-5 max-w-2xl text-lg leading-relaxed text-text">{intro}</div> : null}
        {children}
      </div>
    </div>
  );
}
