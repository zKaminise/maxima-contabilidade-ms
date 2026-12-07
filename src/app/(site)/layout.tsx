import { MessageCircle } from 'lucide-react';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { JsonLd } from '@/components/site/json-ld';
import { organizationJsonLd, websiteJsonLd } from '@/lib/site/seo';
import { getSiteSettings, whatsappUrl } from '@/lib/site/settings';

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  const settings = await getSiteSettings();
  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
      >
        Pular para o conteúdo
      </a>
      <SiteHeader whatsappHref={whatsappUrl(settings)} whatsappLabel="Falar com um contador" />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      {/* No celular o cabeçalho não tem espaço para o botão: ele flutua no canto. */}
      <a
        href={whatsappUrl(settings)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-primary fixed right-4 z-30 size-14 rounded-full p-0 shadow-[0_6px_20px_rgb(27_47_78/0.28)] sm:hidden"
        style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        <MessageCircle aria-hidden size={26} />
        <span className="sr-only">Falar com um contador pelo WhatsApp (abre em nova aba)</span>
      </a>
      <JsonLd data={organizationJsonLd(settings)} />
      <JsonLd data={websiteJsonLd()} />
    </>
  );
}
