'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CheckList } from '@/components/site/check-list';
import { SPECIALTIES } from '@/lib/site/content';

/**
 * Especialidades na home. No desktop a foto fica parada à direita e troca conforme a pessoa desce pelos quatro
 * setores à esquerda; a rolagem é a normal da página e todo o texto está sempre visível. No celular cada setor
 * traz a própria foto em cima.
 */
export function SpecialtyStory({ titleClassName }: { titleClassName: string }) {
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const section = useRef<HTMLElement>(null);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // O setor que cruza o meio da tela é o que aparece na foto.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const step of steps.current) if (step) observer.observe(step);

    // Fotos recortadas não contam como visíveis e só baixariam na hora da troca: carrega as quatro uma tela antes.
    const preload = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          preload.disconnect();
        }
      },
      { rootMargin: '100% 0px' },
    );
    if (section.current) preload.observe(section.current);
    return () => {
      observer.disconnect();
      preload.disconnect();
    };
  }, []);

  return (
    <section ref={section} aria-labelledby="especialidades" className="border-t border-line lg:grid lg:grid-cols-2">
      <div className="lg:pl-[max(var(--gutter),calc((100vw-var(--max))/2))]">
        <div className="px-[var(--gutter)] pb-10 pt-16 md:pt-24 lg:pb-0 lg:pl-0 lg:pr-14">
          <h2 id="especialidades" className={titleClassName}>
            Especialistas em quatro tipos de cliente
          </h2>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Cada área tem regras, prazos e benefícios próprios. Conhecer o seu setor é o que permite antecipar obrigações,
            evitar multas e pagar só o imposto devido.
          </p>
        </div>
        <ul>
          {SPECIALTIES.map((s, i) => (
            <li
              key={s.slug}
              ref={(el) => {
                steps.current[i] = el;
              }}
              data-index={i}
              className="lg:flex lg:min-h-[74svh] lg:flex-col lg:justify-center lg:pr-14"
            >
              <div className="relative aspect-[16/9] bg-shade lg:hidden">
                <Image src={s.image.src} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: s.image.banner }} />
              </div>
              <div className="px-[var(--gutter)] pb-12 pt-6 lg:px-0 lg:py-10">
                <h3 className="max-w-[12ch] text-[clamp(1.9rem,4.4vw,3.9rem)] leading-[1.02]">{s.name}</h3>
                <p className="mt-4 max-w-md text-lg text-muted">{s.short}</p>
                <CheckList items={s.services.map((service) => service.title)} className="mt-6 hidden space-y-2 lg:block" />
                <Link href={`/especialidades/${s.slug}`} className="btn btn-outline mt-6 lg:mt-8">
                  Ver especialidade
                  <span className="sr-only">: {s.name}</span>
                  <ArrowRight aria-hidden size={18} />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div aria-hidden className="hidden lg:block">
        <div className="sticky top-[4.5rem] h-[calc(100svh-4.5rem)] overflow-hidden bg-shade">
          {SPECIALTIES.map((s, i) => (
            <div key={s.slug} className="story-photo absolute inset-0" data-shown={i <= active}>
              <Image src={s.image.src} alt="" fill loading={near ? 'eager' : 'lazy'} sizes="(min-width: 1024px) 90vw, 1px" className="object-cover" style={{ objectPosition: s.image.panel }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
