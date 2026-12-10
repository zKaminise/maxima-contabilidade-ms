import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftRight, ArrowRight, Building2, Phone } from 'lucide-react';
import { ArticleCard } from '@/components/site/article-card';
import { Cobogo, SunLight } from '@/components/site/cobogo';
import { ContactBand } from '@/components/site/contact-band';
import { FaqList } from '@/components/site/faq-list';
import { formatNumber } from '@/components/site/format';
import { GlossarySearchForm } from '@/components/site/glossary-search-form';
import { GoogleReviews } from '@/components/site/google-reviews';
import { InfinityMark } from '@/components/site/infinity-mark';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { WhatsappPreview } from '@/components/site/whatsapp-preview';
import { getFaq, getLatestArticles, getLetterCounts } from '@/lib/data/content';
import { GLOSSARY_LETTERS } from '@/lib/content/text';
import { HELP_OPTIONS, SERVICES, SPECIALTIES } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings, whatsappTextUrl, whatsappUrl } from '@/lib/site/settings';

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export const metadata = pageMetadata({
  // Na aba do navegador aparece só o nome; ao compartilhar o link, o título completo.
  title: 'Máxima Contabilidade',
  socialTitle: 'Escritório de contabilidade em Campo Grande – MS | Máxima Contabilidade',
  description:
    'Contabilidade em Campo Grande para abrir empresa, pagar o imposto certo, folha de pagamento e Imposto de Renda. Atendimento em todo o MS desde 2013.',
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
      {/* Abertura: o título e a ação à esquerda; a equipe vista pela treliça de cobogó à direita. */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-y-0 left-0 -z-10 w-full overflow-hidden lg:w-[59%]">
          <SunLight />
        </div>
        <div className="container-site lg:grid lg:min-h-[min(calc(100svh-4.5rem),56rem)] lg:grid-cols-12">
          <div className="flex flex-col pb-10 pt-10 sm:pt-14 lg:col-span-7 lg:pb-12 lg:pr-6 lg:pt-16">
            <h1 className="max-w-[17ch] text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.03]">
              Contabilidade em Campo Grande para abrir, organizar e fazer crescer a sua empresa
            </h1>
            <p className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-text sm:text-[1.15rem]">
              A {settings.company.trade_name} cuida dos impostos, da folha de pagamento, da abertura de empresas e do
              Imposto de Renda, com atenção especial a profissionais da saúde, produtores rurais, terceiro setor e
              pequenas empresas.
            </p>

            {/* A ação principal e, ao lado, exatamente a mensagem que ela envia. */}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end">
              <a
                href={whatsappUrl(settings)}
                className="btn btn-primary btn-lg min-h-[3.75rem] text-[1.12rem] sm:shrink-0"
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappIcon size={22} />
                Chamar no WhatsApp
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
              <WhatsappPreview text={settings.whatsapp_messages.default} className="max-w-[17rem]" />
            </div>
            <div className="mt-4 grid max-w-xl gap-3 sm:grid-cols-2">
              <a
                href={whatsappUrl(settings, 'open_company')}
                className="btn btn-outline"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Building2 aria-hidden size={18} />
                Abrir minha empresa
                <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
              </a>
              <a
                href={whatsappUrl(settings, 'change_accountant')}
                className="btn btn-outline"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ArrowLeftRight aria-hidden size={18} />
                Trocar de contador
                <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
              </a>
            </div>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 text-[0.95rem] text-muted">
              Prefere ligar?
              <a
                href={`tel:${settings.contact.phone_e164}`}
                className="link-double inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink"
              >
                <Phone aria-hidden size={15} />
                {settings.contact.phone}
              </a>
              <span aria-hidden className="text-line-strong">·</span>
              <span>Atendimento de {lowerFirst(settings.hours.label)}</span>
            </p>

            <ul className="mt-9 grid gap-x-6 gap-y-3 border-t-[3px] border-ink pt-5 text-[0.95rem] leading-snug text-ink sm:grid-cols-3 lg:mt-auto">
              <li className="flex items-start gap-2.5">
                <InfinityMark className="mt-1 text-gold" />
                Escritório em Campo Grande desde {foundedYear}
              </li>
              <li className="flex items-start gap-2.5">
                <InfinityMark className="mt-1 text-gold" />
                {settings.address.service_area}
              </li>
              <li className="flex items-start gap-2.5">
                <InfinityMark className="mt-1 text-gold" />
                Equipe separada por área: contábil, fiscal e departamento pessoal
              </li>
            </ul>
          </div>
        </div>

        <figure className="relative mb-[3.6rem] aspect-[40/34] bg-shade sm:mb-0 sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[41%]">
          <Image
            src="/images/equipe/equipe-escritorio.webp"
            alt="Equipe da Máxima Assessoria Contábil reunida no escritório, todos com a camisa lilás da empresa"
            fill
            priority
            sizes="(min-width: 1024px) 41vw, 100vw"
            className="object-cover object-[50%_12%] lg:object-[50%_30%]"
          />
          {/* A treliça fica na borda: nenhum bloco passa por cima de um rosto. */}
          <div className="absolute inset-0 [mask-image:linear-gradient(180deg,#000_8%,transparent_22%)] lg:[mask-image:linear-gradient(90deg,#000_12%,transparent_26%)]">
            <Cobogo name="abertura" cols={9} rows={13} sweep />
          </div>
          {/* No celular a legenda sai da foto (fica logo abaixo) para não cobrir ninguém. */}
          <figcaption className="absolute inset-x-0 top-full bg-concrete-soft px-[var(--gutter)] py-2.5 text-sm leading-snug text-ink sm:inset-x-auto sm:top-auto sm:bottom-5 sm:right-5 sm:max-w-[18rem] sm:bg-paper/95 sm:px-3 sm:py-2">
            Equipe da Máxima no escritório da {settings.address.district}, em Campo Grande.
          </figcaption>
        </figure>
      </section>

      {/* Atalhos para o WhatsApp: um balcão com quatro guichês, cada um com a mensagem pronta. */}
      <section aria-labelledby="ajuda" className="bg-concrete-soft">
        <div className="container-site py-16 md:py-20">
          <div className="grid gap-3 md:grid-cols-12 md:items-end">
            <h2 id="ajuda" className={`${sectionTitle} md:col-span-6`}>Do que você precisa?</h2>
            <p className="max-w-lg text-muted md:col-span-6 md:col-start-7">
              Escolha uma opção e fale direto com a equipe pelo WhatsApp, com a mensagem já escrita.
            </p>
          </div>
          <ul className="mt-10 grid border-t-[3px] border-ink bg-paper shadow-[0_1px_2px_rgb(19_36_63/0.08),0_18px_40px_-28px_rgb(19_36_63/0.45)] sm:grid-cols-2 lg:grid-cols-4">
            {HELP_OPTIONS.map((option) => {
              const message = option.settingsMessage
                ? settings.whatsapp_messages[option.settingsMessage]
                : (option.message ?? '');
              return (
                <li key={option.title} className="border-b border-line last:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
                  <a
                    href={option.settingsMessage ? whatsappUrl(settings, option.settingsMessage) : whatsappTextUrl(settings, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lattice-hover group flex h-full flex-col gap-2 px-5 py-6 no-underline sm:px-6 sm:py-7"
                  >
                    <span className="font-display text-[1.25rem] leading-tight text-ink">{option.title}</span>
                    <span className="text-[0.97rem] text-muted">{option.text}</span>
                    {message ? (
                      <span className="mt-3 rounded-[0_10px_10px_10px] border border-line bg-white px-3 py-2 text-sm leading-snug text-ink">
                        {message}
                      </span>
                    ) : null}
                    <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[0.95rem] font-semibold text-ink">
                      <WhatsappIcon size={18} className="text-whatsapp" />
                      Chamar no WhatsApp
                      <ArrowRight aria-hidden size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Avaliações do Google: a prova vem logo depois dos atalhos. ------ */}
      <GoogleReviews titleClassName={sectionTitle} />

      {/* Especialidades ------------------------------------------------- */}
      <section aria-labelledby="especialidades" className="border-t border-line">
        <div className="container-site py-16 md:py-24">
          <div className="grid gap-4 md:grid-cols-12">
            <h2 id="especialidades" className={`${sectionTitle} md:col-span-6`}>
              Especialistas em quatro tipos de cliente
            </h2>
            <p className="max-w-xl text-lg text-muted md:col-span-5 md:col-start-8">
              Cada área tem regras, prazos e benefícios próprios. Conhecer o seu setor é o que permite antecipar
              obrigações, evitar multas e pagar só o imposto devido.
            </p>
          </div>
          <ul className="mt-12 border-t-[3px] border-ink">
            {SPECIALTIES.map((s) => (
              <li key={s.slug} className="border-b border-line">
                <Link
                  href={`/especialidades/${s.slug}`}
                  className="lattice-hover group grid gap-2 px-1 py-7 no-underline md:grid-cols-12 md:items-center md:gap-6 md:px-3"
                >
                  <span className="font-display text-[clamp(1.55rem,2.7vw,2.15rem)] leading-tight text-ink md:col-span-5">
                    {s.name}
                  </span>
                  <span className="text-[1.0625rem] text-muted md:col-span-5">{s.short}</span>
                  <span className="inline-flex items-center gap-2 text-[0.95rem] font-semibold text-ink md:col-span-2 md:justify-end">
                    Ver especialidade
                    <ArrowRight aria-hidden size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Serviços: uma tabela de duas colunas sobre o concreto. -------- */}
      <section aria-labelledby="servicos" className="relative isolate overflow-hidden bg-concrete">
        {/* Luz da treliça parada no concreto, no módulo de 72 px; a faixa mede múltiplos do módulo. */}
        <SunLight className="sun-light-still" />
        <div className="container-site grid gap-12 py-18 md:py-36 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="servicos" className={sectionTitle}>O que fazemos por você</h2>
            <p className="mt-4 text-text">
              Da abertura da empresa à declaração do Imposto de Renda, com uma equipe que separa contábil, fiscal e
              departamento pessoal.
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

      {/* Blog ----------------------------------------------------------- */}
      {articles.length > 0 ? (
        <section aria-labelledby="blog" className="container-site py-16 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="blog" className={sectionTitle}>Artigos recentes</h2>
            <Link href="/blog" className="link-double inline-flex min-h-11 items-center font-semibold text-ink">
              Ver todos os artigos
            </Link>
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
          <div className="container-site py-16 md:py-24">
            <div className="grid gap-4 md:grid-cols-12">
              <h2 id="equipe" className={`${sectionTitle} md:col-span-6`}>Quem vai cuidar da sua contabilidade</h2>
              <p className="max-w-lg text-muted md:col-span-5 md:col-start-8">
                Uma equipe dividida por área, para que cada assunto seja tratado por quem entende dele.
              </p>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-5">
              {settings.team.map((person) => (
                <li key={person.name}>
                  <div className="overflow-hidden bg-concrete">
                    <Image
                      src={person.photo}
                      alt={`${person.name}, ${person.role}`}
                      width={800}
                      height={1000}
                      sizes="(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 45vw"
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </div>
                  <p className="mt-3 border-t-[3px] border-ink pt-3 font-display text-[1.25rem] leading-tight text-ink">
                    {person.name}
                  </p>
                  <p className="mt-1 text-sm text-muted">{person.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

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
