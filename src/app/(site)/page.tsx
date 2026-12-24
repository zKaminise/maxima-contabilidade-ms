import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { ArticleCard } from '@/components/site/article-card';
import { ContactBand } from '@/components/site/contact-band';
import { FaqList } from '@/components/site/faq-list';
import { formatNumber } from '@/components/site/format';
import { GlossarySearchForm } from '@/components/site/glossary-search-form';
import { GoogleReviews } from '@/components/site/google-reviews';
import { HomeHero } from '@/components/site/home-hero';
import { SpecialtyStory } from '@/components/site/specialty-story';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { getFaq, getLatestArticles, getLetterCounts } from '@/lib/data/content';
import { GLOSSARY_LETTERS } from '@/lib/content/text';
import { HELP_OPTIONS, SERVICES } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings, whatsappTextUrl, whatsappUrl } from '@/lib/site/settings';

export const metadata = pageMetadata({
  // Na aba do navegador aparece só o nome; ao compartilhar o link, o título completo.
  title: 'Máxima Contabilidade',
  socialTitle: 'Escritório de contabilidade em Campo Grande – MS | Máxima Contabilidade',
  description:
    'Contabilidade consultiva em Campo Grande para abrir empresa, pagar o imposto certo, folha de pagamento e Imposto de Renda. Escritório desde 2013.',
  path: '/',
  absoluteTitle: true,
});

const sectionTitle = 'text-[clamp(1.95rem,3.6vw,2.9rem)]';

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
      <HomeHero settings={settings} />

      {/* Atalhos para o WhatsApp: quatro pedidos em letra grande, cada um com a mensagem pronta. */}
      <section aria-labelledby="ajuda">
        <div className="container-site grid gap-10 py-16 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="ajuda" className={sectionTitle}>Do que você precisa?</h2>
            <p className="mt-4 max-w-sm text-muted">
              Escolha uma opção e fale direto com a equipe pelo WhatsApp, com a mensagem já escrita.
            </p>
            <ul className="mt-8 space-y-2.5 text-[0.97rem] leading-snug text-ink">
              <li className="flex items-start gap-2.5">
                <Check aria-hidden size={18} strokeWidth={2.5} className="mt-0.5 shrink-0 text-gold-text" />
                Escritório em Campo Grande desde {foundedYear}
              </li>
              <li className="flex items-start gap-2.5">
                <Check aria-hidden size={18} strokeWidth={2.5} className="mt-0.5 shrink-0 text-gold-text" />
                Equipe separada por área: contábil, fiscal e departamento pessoal
              </li>
            </ul>
          </div>
          <ul className="self-start border-t-[3px] border-ink lg:col-span-8">
            {HELP_OPTIONS.map((option) => {
              const message = option.settingsMessage
                ? settings.whatsapp_messages[option.settingsMessage]
                : (option.message ?? '');
              return (
                <li key={option.title} className="border-b border-ink/15">
                  <a
                    href={option.settingsMessage ? whatsappUrl(settings, option.settingsMessage) : whatsappTextUrl(settings, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lattice-hover group grid grid-cols-[1fr_auto] items-center gap-x-6 py-6 no-underline sm:px-4"
                  >
                    <span>
                      <span className="block font-display text-[clamp(1.4rem,2.7vw,2.15rem)] leading-[1.1] text-ink">{option.title}</span>
                      <span className="mt-1.5 block max-w-xl text-[0.98rem] text-muted">{option.text}</span>
                    </span>
                    <span className="flex items-center gap-3 text-ink">
                      <WhatsappIcon size={26} className="text-whatsapp" />
                      <ArrowRight aria-hidden size={20} className="hidden transition-transform duration-300 group-hover:translate-x-1 sm:block" />
                    </span>
                    <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <SpecialtyStory titleClassName={sectionTitle} />

      {/* Avaliações do Google: a prova vem logo depois dos atalhos. ------ */}
      <GoogleReviews />

      {/* Serviços: uma tabela de duas colunas sobre o concreto. -------- */}
      <section aria-labelledby="servicos" className="relative isolate overflow-hidden bg-concrete">
        <div className="container-site grid gap-12 py-16 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="servicos" className={sectionTitle}>Mais do que entregar guias</h2>
            <p className="mt-4 text-text">
              Fazemos contabilidade consultiva: cuidamos das obrigações do dia a dia e usamos os números para orientar as
              suas decisões, da abertura da empresa ao Imposto de Renda.
            </p>
            <Link href="/servicos" className="btn btn-ink btn-lg mt-8">
              Ver todos os serviços
              <ArrowRight aria-hidden size={18} />
            </Link>
          </div>
          <dl className="grid self-start border-t-[3px] border-ink bg-concrete/80 sm:grid-cols-2 lg:col-span-8">
            {SERVICES.map((service) => (
              <div key={service.title} className="border-b border-ink/15 py-6 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
                <dt className="font-display text-[1.25rem] leading-snug text-ink">{service.title}</dt>
                <dd className="mt-2 text-[0.98rem] text-text/85">{service.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Equipe --------------------------------------------------------- */}
      {settings.team.length > 0 ? (
        <section aria-labelledby="equipe" className="border-t border-line">
          <div className="container-site pb-10 pt-16 md:pt-24">
            <div className="grid gap-4 md:grid-cols-12">
              <h2 id="equipe" className={`${sectionTitle} md:col-span-6`}>Quem vai cuidar da sua contabilidade</h2>
              <p className="max-w-lg text-muted md:col-span-5 md:col-start-8">
                Uma equipe dividida por área, para que cada assunto seja tratado por quem entende dele.
              </p>
            </div>
          </div>
          {/* Retratos lado a lado, de borda a borda. No celular a primeira pessoa ocupa a linha inteira. */}
          <ul className="grid grid-cols-2 gap-x-px gap-y-8 pb-14 md:grid-cols-5 md:pb-16">
            {settings.team.map((person) => (
              <li key={person.name} className="group max-md:first:col-span-2">
                <div className="overflow-hidden bg-concrete">
                  <Image
                    src={person.photo}
                    alt={`${person.name}, ${person.role}`}
                    width={800}
                    height={1000}
                    sizes="(min-width: 768px) 20vw, 100vw"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-first:max-md:aspect-[5/4] group-first:max-md:object-[50%_22%] group-hover:scale-[1.03]"
                  />
                </div>
                <p className="px-4 pt-4 font-display text-[1.3rem] leading-tight text-ink lg:px-5">{person.name}</p>
                <p className="mt-1 px-4 text-sm text-muted lg:px-5">{person.role}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Blog ----------------------------------------------------------- */}
      {articles.length > 0 ? (
        <section aria-labelledby="blog" className="container-site py-16 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="blog" className={sectionTitle}>Artigos recentes</h2>
            <Link href="/blog" className="link-double inline-flex min-h-11 items-center font-semibold text-ink">
              Ver todos os artigos
            </Link>
          </div>
          <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ArticleCard article={articles[0]} variant="large" />
            </div>
            <div className="space-y-10 lg:col-span-5">
              {articles.slice(1).map((article) => (
                <ArticleCard key={article.id} article={article} variant="compact" />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Glossário ------------------------------------------------------ */}
      <section aria-labelledby="glossario" className="on-navy bg-ink text-on-navy">
        <div className="container-site grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 id="glossario" className={`${sectionTitle} text-on-navy`}>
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
            <ul className="grid grid-cols-6 gap-px border border-gold/40 bg-gold/30 sm:grid-cols-9">
              {GLOSSARY_LETTERS.filter((l) => l !== '#').map((letter) => {
                const count = letterCounts[letter] ?? 0;
                return (
                  <li key={letter} className="bg-ink">
                    {count > 0 ? (
                      <Link
                        href={`/glossario?letra=${letter}`}
                        className="flex aspect-square items-center justify-center font-display text-[clamp(1.5rem,2.8vw,2.15rem)] text-on-navy no-underline transition-colors duration-200 hover:bg-sun hover:text-shade"
                        aria-label={`Letra ${letter}, ${count} termos`}
                      >
                        {letter}
                      </Link>
                    ) : (
                      <span
                        className="flex aspect-square items-center justify-center bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),rgb(255_255_255/0.22)_50%,transparent_calc(50%+1px))] font-display text-[clamp(1.5rem,2.8vw,2.15rem)] text-white/30"
                        aria-label={`Letra ${letter}, sem termos`}
                      >
                        {letter}
                      </span>
                    )}
                  </li>
                );
              })}
              {/* Fecha a grade: 26 letras + 1 = 3 linhas de 9 (ou ocupa o resto da última linha de 6). */}
              <li className="col-span-4 bg-ink sm:col-span-1">
                <Link
                  href="/glossario"
                  className="flex h-full min-h-11 items-center justify-center bg-sun px-2 text-center text-[0.95rem] font-semibold leading-tight text-shade no-underline transition-colors duration-200 hover:bg-sun-soft"
                >
                  Todos
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </section>

      {/* Perguntas frequentes ------------------------------------------- */}
      {faq.length > 0 ? (
        <section aria-labelledby="faq" className="bg-concrete-soft">
          <div className="container-site grid gap-10 py-16 md:py-24 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="faq" className={sectionTitle}>Perguntas frequentes</h2>
              <p className="mt-4 text-muted">Não achou a sua dúvida? Pergunte direto para a equipe.</p>
              <Link href="/perguntas-frequentes" className="link-double mt-6 inline-flex min-h-11 items-center font-semibold text-ink">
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
