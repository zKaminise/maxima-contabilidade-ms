import Image from 'next/image';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/site/breadcrumbs';

/**
 * Cabeçalho das páginas internas: trilha, título e introdução sobre marinho, com uma foto do tema da página à
 * direita (no celular, no alto), fundida ao fundo por máscara. As fotos ficam em `public/images/banners/`
 * e a origem de cada uma está em `docs/banners.md`.
 */
export function PageHeader({
  title,
  intro,
  breadcrumbs,
  children,
  tone = 'banner',
  image = '/images/banners/servicos.webp',
  imagePosition = '50% 50%',
}: {
  title: ReactNode;
  intro?: ReactNode;
  breadcrumbs: { name: string; path: string }[];
  children?: ReactNode;
  /** `banner`: foto do tema com véu marinho. `plain`: só o fundo do papel. */
  tone?: 'banner' | 'plain';
  /** Foto do tema da página (decorativa). */
  image?: string;
  /** Ponto da foto que fica sempre visível no recorte (CSS `object-position`). */
  imagePosition?: string;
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
    <div className="page-banner on-navy relative isolate overflow-hidden border-b-[3px] border-sun bg-shade text-on-navy">
      {/* A foto fica à direita (no celular, no alto) e se funde ao marinho por máscara: o texto nunca fica sobre ela. */}
      <div
        aria-hidden
        className="relative aspect-[16/7] [mask-image:linear-gradient(180deg,#000_55%,transparent)] sm:aspect-[16/5] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[46%] lg:[mask-image:linear-gradient(90deg,transparent_0,#000_38%)]"
      >
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 46vw, 100vw"
          className="banner-image object-cover"
          style={{ objectPosition: imagePosition }}
        />
      </div>
      <div className="container-site relative pb-14 pt-2 md:pb-20 lg:pr-[42%] lg:pt-10">
        <Breadcrumbs items={breadcrumbs} onDark />
        <h1 className="mt-6 max-w-4xl text-[clamp(2.1rem,4.4vw,3.5rem)] text-on-navy">{title}</h1>
        {intro ? <div className="mt-5 max-w-2xl text-lg leading-relaxed text-on-navy-muted">{intro}</div> : null}
        {children}
      </div>
    </div>
  );
}
