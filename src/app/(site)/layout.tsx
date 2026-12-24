import { Suspense } from 'react';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { JsonLd } from '@/components/site/json-ld';
import { VisitCounter } from '@/components/site/visit-counter';
import { WhatsappFeedback } from '@/components/site/whatsapp-feedback';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { organizationJsonLd, websiteJsonLd } from '@/lib/site/seo';
import { getSiteSettings, whatsappUrl } from '@/lib/site/settings';

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  const settings = await getSiteSettings();
  return (
    // `contents`: o wrapper só aplica o visual do site (fontes e componentes); não cria caixa no layout.
    <div className="site-world contents">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-shade focus:px-4 focus:py-3 focus:text-white"
      >
        Pular para o conteúdo
      </a>
      <SiteHeader whatsappHref={whatsappUrl(settings)} whatsappLabel="Chamar no WhatsApp" />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      {/* WhatsApp sempre à mão, em qualquer página e tamanho de tela. */}
      <a
        href={whatsappUrl(settings)}
        target="_blank"
        rel="noopener noreferrer"
        className="wa-float fixed right-4 z-30 inline-flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_2px_4px_rgb(19_36_63/0.2),0_10px_24px_-6px_rgb(19_36_63/0.45)] ring-4 ring-white/70 transition-[background-color,transform] duration-150 hover:bg-whatsapp-hover active:translate-y-px sm:right-6 sm:size-15"
        style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        <WhatsappIcon size={30} />
        <span className="sr-only">Chamar no WhatsApp (abre em nova aba)</span>
      </a>
      <WhatsappFeedback />
      <Suspense fallback={null}>
        <VisitCounter />
      </Suspense>
      <JsonLd data={organizationJsonLd(settings)} />
      <JsonLd data={websiteJsonLd()} />
    </div>
  );
}
