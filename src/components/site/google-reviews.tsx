import { Star } from 'lucide-react';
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
 * Avaliações do Google: a primeira em letra de destaque num campo marinho de borda a borda; as demais como citações
 * abertas por um fio de tinta. Sem nota geral nem contagem: só o que o cliente publicou.
 */
export function GoogleReviews() {
  const [featured, ...rest] = GOOGLE_REVIEWS;
  return (
    <section aria-labelledby="avaliacoes">
      <div className="on-navy bg-ink text-on-navy">
        <div className="container-site py-16 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <h2 id="avaliacoes" className="text-[clamp(1.35rem,2vw,1.6rem)] text-on-navy">O que dizem os clientes</h2>
            <p className="text-on-navy-muted">Avaliações publicadas no perfil da Máxima no Google</p>
          </div>
          <figure className="mt-10 md:mt-14">
            <Stars className="text-sun" />
            <blockquote className="mt-6 font-display text-[clamp(1.6rem,4.3vw,3.7rem)] leading-[1.1] text-balance text-on-navy">
              “{featured.text}”
            </blockquote>
            <figcaption className="mt-10 flex items-center gap-3">
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-sun font-display text-[0.95rem] text-shade">
                {initials(featured.name)}
              </span>
              <span className="flex flex-col">
                <span className="font-semibold text-on-navy">{featured.name}</span>
                <span className="text-sm text-on-navy-muted">Avaliação no Google</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </div>

      {/* No celular as avaliações correm de lado, com a próxima aparecendo na borda. O `relative` prende aqui os
          textos só para leitor de tela; sem ele, a página inteira desliza para o lado. */}
      <ul
        tabIndex={0}
        aria-label="Mais avaliações de clientes"
        className="relative flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-6 overflow-x-auto px-[var(--gutter)] py-14 md:mx-auto md:grid md:max-w-[calc(var(--max)+var(--gutter)*2)] md:grid-cols-2 md:gap-x-10 md:gap-y-12 md:overflow-visible md:py-20 lg:grid-cols-6"
      >
        {rest.map((review) => (
          <li key={review.name} className="w-[80%] shrink-0 snap-start md:w-auto md:last:col-span-2 lg:col-span-2 lg:nth-[n+4]:col-span-3">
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
    </section>
  );
}
