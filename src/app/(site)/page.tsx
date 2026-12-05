import Image from 'next/image';
import Link from 'next/link';
import { Fragment } from 'react';
import { MessageCircle } from 'lucide-react';
import { ArticleCard } from '@/components/site/article-card';
import { ContactBand } from '@/components/site/contact-band';
import { FaqList } from '@/components/site/faq-list';
import { formatNumber } from '@/components/site/format';
import { GlossarySearchForm } from '@/components/site/glossary-search-form';
import { getFaq, getLatestArticles, getLetterCounts } from '@/lib/data/content';
import { GLOSSARY_LETTERS } from '@/lib/content/text';
import { SERVICES, SPECIALTIES } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings, whatsappUrl } from '@/lib/site/settings';

export const metadata = pageMetadata({
  title: 'Máxima Contabilidade MS | Escritório de contabilidade em Campo Grande',
  description:
    'Contabilidade em Campo Grande (MS) para profissionais da saúde, produtores rurais, terceiro setor e micro e pequenas empresas. Atendimento em todo o MS.',
  path: '/',
  absoluteTitle: true,
});

export default async function HomePage() {
  const [settings, articles, letterCounts, faq] = await Promise.all([
    getSiteSettings(),
    getLatestArticles(3),
    getLetterCounts(),
    getFaq(),
  ]);
  const totalTerms = Object.values(letterCounts).reduce((a, b) => a + b, 0);
  const foundedYear = settings.company.founded_at.slice(0, 4);

  return (
    <>
      {/* Abertura -------------------------------------------------------- */}
      <section className="container-site grid gap-12 pb-16 pt-12 md:pt-16 lg:grid-cols-12 lg:gap-10 lg:pb-24">
        <div className="lg:col-span-7 lg:pt-6">
          <h1 className="text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.04] tracking-[-0.01em]">
            Contabilidade para quem cuida de{' '}
            {SPECIALTIES.map((s, i) => (
              <Fragment key={s.slug}>
                <Link href={`/especialidades/${s.slug}`} className="link-double whitespace-nowrap">
                  {s.heroWord}
                </Link>
                {i < SPECIALTIES.length - 2 ? ', ' : i === SPECIALTIES.length - 2 ? ' e ' : '.'}
              </Fragment>
            ))}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
            Somos a Máxima Assessoria Contábil, um escritório em Campo Grande que atende todo o Mato Grosso do Sul
            desde {foundedYear}. Cuidamos dos impostos, da rotina contábil e das decisões que fazem o seu negócio crescer.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={whatsappUrl(settings, 'open_company')} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden size={18} />
              Quero abrir minha empresa
            </a>
            <a href={whatsappUrl(settings, 'change_accountant')} className="btn btn-outline" target="_blank" rel="noopener noreferrer">
              Quero mudar de contador
            </a>
          </div>
        </div>

        <figure className="relative lg:col-span-5">
          <div aria-hidden className="absolute -right-[var(--gutter)] -top-6 bottom-10 left-10 bg-lilac lg:left-14" />
          <Image
            src="/images/equipe/equipe-escritorio.webp"
            alt="Equipe da Máxima Assessoria Contábil reunida no escritório, todos com a camisa lilás da empresa"
            width={1100}
            height={1375}
            priority
            sizes="(min-width: 1024px) 34vw, 100vw"
            className="relative aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5]"
          />
          <figcaption className="relative mt-3 text-sm text-muted">
            Equipe da Máxima no escritório da {settings.address.district}, em Campo Grande.
          </figcaption>
        </figure>
      </section>

      {/* Especialidades ------------------------------------------------- */}
      <section aria-labelledby="especialidades" className="border-t border-line">
        <div className="container-site py-16 md:py-20">
          <div className="grid gap-4 md:grid-cols-12">
            <h2 id="especialidades" className="text-[clamp(1.9rem,3.5vw,2.75rem)] md:col-span-5">
              Especialistas em quatro tipos de cliente
            </h2>
            <p className="max-w-xl text-lg text-muted md:col-span-6 md:col-start-7">
              Cada área tem regras, prazos e benefícios próprios. Conhecer o seu setor é o que permite antecipar
              obrigações, evitar multas e pagar só o imposto devido.
            </p>
          </div>
          <ul className="mt-12 border-t border-line">
            {SPECIALTIES.map((s) => (
              <li key={s.slug} className="border-b border-line">
                <Link
                  href={`/especialidades/${s.slug}`}
                  className="group grid gap-2 py-7 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <span className="font-serif text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight text-ink group-hover:link-double md:col-span-5">
                    {s.name}
                  </span>
                  <span className="text-[1.02rem] text-muted md:col-span-5">{s.short}</span>
                  <span className="text-sm font-semibold text-ink md:col-span-2 md:text-right">
                    Ver especialidade
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Serviços ------------------------------------------------------- */}
      <section aria-labelledby="servicos" className="bg-lilac">
        <div className="container-site grid gap-12 py-16 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="servicos" className="text-[clamp(1.9rem,3.5vw,2.75rem)]">O que fazemos por você</h2>
            <p className="mt-4 text-muted">
              Da abertura da empresa à declaração do Imposto de Renda, com uma equipe que separa contábil, fiscal e
              departamento pessoal.
            </p>
            <Link href="/servicos" className="btn btn-ink mt-8">Ver todos os serviços</Link>
          </div>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {SERVICES.map((service) => (
              <div key={service.title} className="border-t-[3px] border-double border-gold pt-4">
                <dt className="font-serif text-[1.35rem] leading-snug text-ink">{service.title}</dt>
                <dd className="mt-2 text-[0.98rem] text-muted">{service.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Glossário ------------------------------------------------------ */}
      <section aria-labelledby="glossario" className="on-navy bg-navy text-on-navy">
        <div className="container-site grid gap-12 py-16 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="glossario" className="text-[clamp(1.9rem,3.5vw,2.75rem)] text-on-navy">
              Glossário contábil de A a Z
            </h2>
            <p className="mt-4 max-w-md text-on-navy-muted">
              {totalTerms > 0
                ? `${formatNumber(totalTerms)} termos de contabilidade, impostos e gestão explicados em linguagem simples.`
                : 'Termos de contabilidade, impostos e gestão explicados em linguagem simples.'}
            </p>
            <GlossarySearchForm className="mt-8" tone="navy" />
          </div>
          <nav aria-label="Glossário por letra" className="lg:col-span-7">
            <ul className="grid grid-cols-6 gap-px bg-white/10 sm:grid-cols-9">
              {GLOSSARY_LETTERS.filter((l) => l !== '#').map((letter) => {
                const count = letterCounts[letter] ?? 0;
                return (
                  <li key={letter} className="bg-navy">
                    {count > 0 ? (
                      <Link
                        href={`/glossario?letra=${letter}`}
                        className="flex aspect-square flex-col items-center justify-center font-serif text-[clamp(1.6rem,3vw,2.3rem)] text-on-navy transition-colors hover:bg-white/10 hover:text-gold-bright"
                        aria-label={`Letra ${letter}, ${count} termos`}
                      >
                        {letter}
                      </Link>
                    ) : (
                      <span
                        className="flex aspect-square items-center justify-center font-serif text-[clamp(1.6rem,3vw,2.3rem)] text-white/25"
                        aria-label={`Letra ${letter}, sem termos`}
                      >
                        {letter}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </section>

      {/* Blog ----------------------------------------------------------- */}
      {articles.length > 0 ? (
        <section aria-labelledby="blog" className="container-site py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="blog" className="text-[clamp(1.9rem,3.5vw,2.75rem)]">Artigos recentes</h2>
            <Link href="/blog" className="link-double font-semibold text-ink">Ver todos os artigos</Link>
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Equipe --------------------------------------------------------- */}
      {settings.team.length > 0 ? (
        <section aria-labelledby="equipe" className="border-t border-line">
          <div className="container-site py-16 md:py-20">
            <div className="grid gap-4 md:grid-cols-12">
              <h2 id="equipe" className="text-[clamp(1.9rem,3.5vw,2.75rem)] md:col-span-6">Quem vai cuidar da sua contabilidade</h2>
              <p className="max-w-lg text-muted md:col-span-5 md:col-start-8">
                Uma equipe dividida por área, para que cada assunto seja tratado por quem entende dele.
              </p>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {settings.team.map((person) => (
                <li key={person.name}>
                  <Image
                    src={person.photo}
                    alt={`${person.name}, ${person.role}`}
                    width={800}
                    height={1000}
                    sizes="(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 45vw"
                    className="aspect-[4/5] w-full bg-lilac object-cover"
                  />
                  <p className="mt-3 font-serif text-xl text-ink">{person.name}</p>
                  <p className="text-sm text-muted">{person.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Perguntas frequentes ------------------------------------------- */}
      {faq.length > 0 ? (
        <section aria-labelledby="faq" className="bg-lilac">
          <div className="container-site grid gap-10 py-16 md:py-20 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="faq" className="text-[clamp(1.9rem,3.5vw,2.75rem)]">Perguntas frequentes</h2>
              <p className="mt-4 text-muted">Não achou a sua dúvida? Pergunte direto para a equipe.</p>
              <Link href="/perguntas-frequentes" className="link-double mt-6 inline-block font-semibold text-ink">
                Ver todas as perguntas
              </Link>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={faq} />
            </div>
          </div>
        </section>
      ) : null}

      <ContactBand settings={settings} />
    </>
  );
}
