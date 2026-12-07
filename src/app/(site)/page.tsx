import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftRight, Building2, Check, Phone } from 'lucide-react';
import { ArticleCard } from '@/components/site/article-card';
import { ContactBand } from '@/components/site/contact-band';
import { FaqList } from '@/components/site/faq-list';
import { formatNumber } from '@/components/site/format';
import { GlossarySearchForm } from '@/components/site/glossary-search-form';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { getFaq, getLatestArticles, getLetterCounts } from '@/lib/data/content';
import { GLOSSARY_LETTERS } from '@/lib/content/text';
import { HELP_OPTIONS, SERVICES, SPECIALTIES } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings, whatsappTextUrl, whatsappUrl } from '@/lib/site/settings';

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export const metadata = pageMetadata({
  title: 'Escritório de contabilidade em Campo Grande – MS | Máxima',
  description:
    'Contabilidade em Campo Grande para abrir empresa, pagar o imposto certo, folha de pagamento e Imposto de Renda. Atendimento em todo o MS desde 2013.',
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
      <section className="container-site grid gap-10 pb-14 pt-10 md:pt-14 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-20">
        <div className="lg:col-span-7">
          <h1 className="text-[clamp(2.25rem,5.2vw,4.1rem)] leading-[1.06] tracking-[-0.01em]">
            Contabilidade em Campo Grande para abrir, organizar e fazer crescer a sua empresa
          </h1>
          <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-muted sm:text-lg">
            A {settings.company.trade_name} cuida dos impostos, da folha de pagamento, da abertura de empresas e do
            Imposto de Renda, com atenção especial a profissionais da saúde, produtores rurais, terceiro setor e
            pequenas empresas.
          </p>
          {/* Uma ação geral e duas com a mensagem já escrita para os pedidos mais comuns. */}
          <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-2">
            <a
              href={whatsappUrl(settings)}
              className="btn btn-primary btn-lg sm:col-span-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsappIcon size={21} />
              Chamar no WhatsApp
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            <a
              href={whatsappUrl(settings, 'open_company')}
              className="btn btn-outline btn-lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Building2 aria-hidden size={19} />
              Abrir minha empresa
              <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
            </a>
            <a
              href={whatsappUrl(settings, 'change_accountant')}
              className="btn btn-outline btn-lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ArrowLeftRight aria-hidden size={19} />
              Trocar de contador
              <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
            </a>
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[0.95rem] text-muted">
            Prefere ligar?
            <a
              href={`tel:${settings.contact.phone_e164}`}
              className="link-double inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink"
            >
              <Phone aria-hidden size={15} />
              {settings.contact.phone}
            </a>
          </p>
          <p className="text-sm text-muted">Atendimento de {lowerFirst(settings.hours.label)}.</p>
          <ul className="mt-7 grid gap-2.5 border-t border-line pt-6 text-[0.98rem] text-ink">
            <li className="flex gap-2.5">
              <Check aria-hidden size={20} className="mt-0.5 shrink-0 text-gold-text" />
              Escritório em Campo Grande desde {foundedYear}
            </li>
            <li className="flex gap-2.5">
              <Check aria-hidden size={20} className="mt-0.5 shrink-0 text-gold-text" />
              {settings.address.service_area}
            </li>
            <li className="flex gap-2.5">
              <Check aria-hidden size={20} className="mt-0.5 shrink-0 text-gold-text" />
              Equipe separada por área: contábil, fiscal e departamento pessoal
            </li>
          </ul>
        </div>

        <figure className="lg:col-span-5">
          <Image
            src="/images/equipe/equipe-escritorio.webp"
            alt="Equipe da Máxima Assessoria Contábil reunida no escritório, todos com a camisa lilás da empresa"
            width={1100}
            height={1375}
            priority
            sizes="(min-width: 1024px) 38vw, 100vw"
            className="aspect-[5/4] w-full object-cover lg:aspect-[4/5]"
          />
          <figcaption className="mt-3 text-sm text-muted">
            Equipe da Máxima no escritório da {settings.address.district}, em Campo Grande.
          </figcaption>
        </figure>
      </section>

      {/* Atalhos para o WhatsApp ----------------------------------------- */}
      <section aria-labelledby="ajuda" className="border-t border-line">
        <div className="container-site py-14 md:py-16">
          <div className="grid gap-3 md:grid-cols-12 md:items-end">
            <h2 id="ajuda" className="text-[clamp(1.9rem,3.5vw,2.75rem)] md:col-span-6">Do que você precisa?</h2>
            <p className="max-w-lg text-muted md:col-span-6 md:col-start-7">
              Escolha uma opção e fale direto com a equipe pelo WhatsApp, com a mensagem já escrita.
            </p>
          </div>
          <ul className="mt-10 grid border-t border-line sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-5 lg:border-t-0">
            {HELP_OPTIONS.map((option) => (
              <li key={option.title} className="border-b border-line lg:border-b-0 lg:border-t-[3px] lg:border-double lg:border-gold">
                <a
                  href={
                    option.settingsMessage
                      ? whatsappUrl(settings, option.settingsMessage)
                      : whatsappTextUrl(settings, option.message ?? '')
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col gap-2 py-6 no-underline transition-colors hover:bg-lilac sm:px-4 lg:px-5"
                >
                  <span className="font-serif text-[1.45rem] leading-snug text-ink">{option.title}</span>
                  <span className="text-[0.98rem] text-muted">{option.text}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-3 text-sm font-semibold text-ink group-hover:link-double">
                    <WhatsappIcon size={17} className="text-gold-text" />
                    Chamar no WhatsApp
                  </span>
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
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
