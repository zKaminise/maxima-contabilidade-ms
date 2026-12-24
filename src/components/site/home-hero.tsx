import type { CSSProperties } from 'react';
import { cacheLife } from 'next/cache';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftRight, Building2, Phone } from 'lucide-react';
import { DaysLeft } from '@/components/site/days-left';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { daysUntil, sentences, splitTitle } from '@/lib/site/hero';
import { whatsappTextUrl, whatsappUrl, type SiteSettings } from '@/lib/site/settings';

const DEFAULT_TITLE = { title: 'Contabilidade em Campo Grande', highlight: 'Contabilidade' };

async function getDaysLeft(date: string) {
  'use cache';
  cacheLife('hours');
  return date ? daysUntil(date) : null;
}

/** Medidas para o destaque ocupar a coluna inteira: pela maior palavra no celular, pela frase no desktop. */
function markSize(mark: string) {
  const longest = Math.max(...mark.trim().split(/\s+/).map((w) => w.length), 6);
  return { '--mark-word': longest, '--mark-line': Math.max(mark.trim().length, 9) } as CSSProperties;
}

/**
 * Abertura da home. O título manda: o destaque em dourado e letra gigante, o resto em branco.
 * A foto fica à direita, saindo do marinho, e a faixa dourada fecha com a contagem de dias ou o telefone.
 */
export async function HomeHero({ settings }: { settings: SiteSettings }) {
  // Assunto do momento, escolhido pela equipe em Configurações. Sem ele, a abertura padrão.
  const topic = settings.hero.enabled && settings.hero.title ? settings.hero : null;
  const { title, highlight } = topic ?? DEFAULT_TITLE;
  const { before, mark, after } = splitTitle(title, highlight);
  // Destaque comprido em letra gigante ocuparia a tela toda: ele fica no tamanho do título.
  const opens = mark && !before.trim() && mark.length <= 26;
  const days = await getDaysLeft(topic?.deadline_date ?? '');
  const showDays = days !== null && days >= 0;

  return (
    <section className="hero on-navy relative isolate overflow-hidden bg-shade text-on-navy">
      <div className="container-site relative z-10 lg:flex lg:min-h-[min(calc(100svh-10.5rem),46rem)] lg:flex-col lg:justify-center">
        <div className="pb-10 pt-9 lg:max-w-[60rem] lg:py-14">
          <h1 className="text-on-navy">
            {opens ? (
              <>
                <span className="hero-mark block text-sun" style={markSize(mark)}>{mark}</span>
                {sentences(after).map((sentence) => (
                  <span key={sentence} className="hero-rest block">{sentence} </span>
                ))}
              </>
            ) : (
              <span className="hero-title block">
                {before}
                {mark ? <span className={`text-sun ${/[.!?:]\s*$/.test(before) ? 'block' : ''}`}>{mark}</span> : null}
                {after}
              </span>
            )}
          </h1>

          <div className="mt-6 max-w-[33rem] lg:mt-7">
            {topic ? (
              <>
                {topic.lead ? <p className="font-display text-[clamp(1.25rem,1.7vw,1.5rem)] leading-[1.25] text-on-navy">{topic.lead}</p> : null}
                {topic.text ? <p className="mt-3 whitespace-pre-line text-[1.05rem] leading-relaxed text-on-navy-muted first:mt-0">{topic.text}</p> : null}
              </>
            ) : (
              <>
                <p className="font-display text-[clamp(1.25rem,1.7vw,1.5rem)] leading-[1.25] text-on-navy">
                  Contabilidade consultiva para abrir, organizar e fazer crescer a sua empresa.
                </p>
                <p className="mt-3 text-[1.05rem] leading-relaxed text-on-navy-muted">
                  Cuidamos dos impostos, da folha e do Imposto de Renda, e orientamos as suas decisões. Com atenção especial
                  à saúde, ao agro, às entidades sem fins lucrativos e às pequenas empresas.
                </p>
              </>
            )}

            {/* O botão geral do WhatsApp fica no cabeçalho do site; aqui, só os pedidos específicos. */}
            {topic ? (
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href={whatsappTextUrl(settings, topic.whatsapp_message)} className="btn btn-primary btn-lg max-sm:w-full" target="_blank" rel="noopener noreferrer">
                  <WhatsappIcon size={21} />
                  {topic.button_label}
                  <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
                </a>
                {topic.link_url ? (
                  <Link href={topic.link_url} className="link-double inline-flex min-h-11 items-center font-semibold text-on-navy">
                    {topic.link_label}
                  </Link>
                ) : null}
              </div>
            ) : (
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <a href={whatsappUrl(settings, 'open_company')} className="btn btn-primary btn-lg" target="_blank" rel="noopener noreferrer">
                  <Building2 aria-hidden size={19} />
                  Abrir minha empresa
                  <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
                </a>
                <a href={whatsappUrl(settings, 'change_accountant')} className="btn btn-outline btn-lg" target="_blank" rel="noopener noreferrer">
                  <ArrowLeftRight aria-hidden size={19} />
                  Trocar de contador
                  <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 bg-sun text-shade">
        <div className="container-site flex flex-col gap-x-10 gap-y-3 py-5 lg:flex-row lg:max-[1439px]:pr-28 lg:items-center lg:justify-between lg:py-4">
          {showDays ? (
            <p className="flex flex-col gap-x-5 gap-y-1 sm:flex-row sm:items-center">
              <strong className="shrink-0 font-display text-[clamp(2.1rem,3.4vw,3rem)] font-[680] leading-none">
                <DaysLeft date={topic!.deadline_date} initial={days} />
              </strong>
              <span className="max-w-[30rem] text-[1.05rem] font-medium leading-snug">{topic!.deadline_label}</span>
            </p>
          ) : null}
          <p className={`flex flex-wrap items-center gap-x-3 text-[0.98rem] ${showDays ? 'lg:shrink-0' : 'w-full lg:justify-between'}`}>
            <span className="inline-flex flex-wrap items-center gap-x-2">
              {showDays ? null : <span>Prefere ligar?</span>}
              <a href={`tel:${settings.contact.phone_e164}`} className="inline-flex min-h-11 items-center gap-2 text-[1.15rem] font-bold text-shade underline decoration-2 underline-offset-4">
                <Phone aria-hidden size={18} />
                {settings.contact.phone}
              </a>
            </span>
            <span>{settings.hours.label}</span>
          </p>
        </div>
      </div>

      <figure className="hero-reveal hero-side relative aspect-[16/10] overflow-hidden lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto">
        <Image
          src={topic?.image_url || '/images/equipe/equipe-logo.webp'}
          alt={
            topic?.image_url
              ? topic.image_alt
              : 'Equipe da Máxima Assessoria Contábil em frente ao logotipo do escritório, todos com a camisa da empresa'
          }
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="hero-photo object-cover object-[50%_40%]"
        />
      </figure>
    </section>
  );
}
