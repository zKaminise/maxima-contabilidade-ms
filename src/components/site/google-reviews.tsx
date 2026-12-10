import { Star } from 'lucide-react';
import { Cobogo } from '@/components/site/cobogo';
import { GOOGLE_REVIEWS } from '@/lib/site/content';

/** Iniciais do nome, como o avatar do Google (sem usar a foto da pessoa). */
function initials(name: string) {
  const words = name.replace(/\./g, '').trim().split(/\s+/);
  return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
}

function Stars({ className = '' }: { className?: string }) {
  return (
    <p className={`flex items-center gap-1 ${className}`.trim()}>
      <span className="sr-only">5 de 5 estrelas</span>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden size={17} fill="currentColor" strokeWidth={0} />
      ))}
    </p>
  );
}

/**
 * Avaliações do Google: uma em destaque no painel marinho (com a coluna de cobogó na borda) e as demais como
 * citações abertas por uma régua de tinta. Sem nota geral nem contagem: só o que o cliente publicou.
 */
export function GoogleReviews({ titleClassName, className = '' }: { titleClassName: string; className?: string }) {
  const [featured, ...rest] = GOOGLE_REVIEWS;
  return (
    <section aria-labelledby="avaliacoes" className={className}>
      <div className="container-site py-16 md:py-24">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <h2 id="avaliacoes" className={`${titleClassName} md:col-span-6`}>
            O que dizem os clientes
          </h2>
          <p className="max-w-xl text-lg text-muted md:col-span-5 md:col-start-8">
            Avaliações publicadas por clientes no perfil da Máxima no Google.
          </p>
        </div>

        <ul className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          <li className="md:col-span-2 lg:row-span-2">
            <figure className="on-navy relative isolate flex h-full flex-col overflow-hidden bg-ink px-7 py-8 text-on-navy sm:px-10 sm:py-10 sm:pr-28">
              <div aria-hidden className="absolute inset-y-0 right-0 -z-10 hidden w-[4.5rem] border-l-[3px] border-sun sm:block">
                <Cobogo name="avaliacao" cols={1} rows={8} tone="shade" />
              </div>
              <Stars className="text-sun" />
              <blockquote className="mt-6 max-w-[34ch] font-display text-[clamp(1.45rem,2.4vw,1.95rem)] leading-[1.22] text-on-navy">
                “{featured.text}”
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 pt-10">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-sun font-display text-[0.95rem] text-shade">
                  {initials(featured.name)}
                </span>
                <span className="flex flex-col">
                  <span className="font-semibold text-on-navy">{featured.name}</span>
                  <span className="text-sm text-on-navy-muted">Avaliação no Google</span>
                </span>
              </figcaption>
            </figure>
          </li>
          {rest.map((review) => (
            <li key={review.name} className="md:last:col-span-2 lg:last:col-span-1">
              <figure className="flex h-full flex-col border-t-[3px] border-ink pt-5">
                <Stars className="text-gold" />
                <blockquote className="mt-4 text-[1.0625rem] leading-relaxed text-text">“{review.text}”</blockquote>
                <figcaption className="mt-auto flex items-center gap-3 pt-6">
                  <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-shade font-display text-[0.95rem] text-sun">
                    {initials(review.name)}
                  </span>
                  <span className="flex flex-col">
                    <span className="font-semibold text-ink">{review.name}</span>
                    <span className="text-sm text-muted">Avaliação no Google</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
