import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SPECIALTIES } from '@/lib/site/content';

/**
 * As quatro especialidades numa faixa única: foto do tema em cima e legenda sobre marinho embaixo.
 * No celular cada uma vira uma linha com a foto à esquerda. As fotos são as mesmas dos banners.
 */
export function SpecialtyPanels({ className = '', headingLevel = 'h3' }: { className?: string; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  return (
    <ul className={`on-navy grid gap-px bg-navy text-on-navy sm:grid-cols-2 lg:grid-cols-4 ${className}`}>
      {SPECIALTIES.map((s) => (
        <li key={s.slug} className="bg-ink">
          <article className="group relative grid h-full grid-cols-[7.5rem_1fr] sm:flex sm:flex-col">
            <div className="relative overflow-hidden bg-shade sm:aspect-[4/3] lg:aspect-[4/5]">
              <Image
                src={s.image.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 36rem, (min-width: 640px) 60vw, 20rem"
                className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                style={{ objectPosition: s.image.panel }}
              />
            </div>
            <div className="relative flex flex-1 flex-col px-5 py-5 sm:px-6 sm:py-6">
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 hidden h-[3px] origin-left scale-x-0 bg-sun transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-focus-within:scale-x-100 group-hover:scale-x-100 sm:block"
              />
              <Heading className="text-[1.25rem] leading-tight text-on-navy sm:text-[1.4rem]">
                <Link href={`/especialidades/${s.slug}`} className="text-on-navy no-underline after:absolute after:inset-0">
                  {s.name}
                </Link>
              </Heading>
              <p className="mt-2 text-[0.97rem] leading-snug text-on-navy-muted">{s.short}</p>
              <span aria-hidden className="mt-auto inline-flex items-center gap-2 pt-4 text-[0.95rem] font-semibold text-on-navy">
                Ver especialidade
                <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
