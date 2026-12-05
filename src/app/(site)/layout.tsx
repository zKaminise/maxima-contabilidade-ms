import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { JsonLd } from '@/components/site/json-ld';
import { organizationJsonLd } from '@/lib/site/seo';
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
      <SiteHeader whatsappHref={whatsappUrl(settings)} whatsappLabel={settings.contact.whatsapp} />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <JsonLd data={organizationJsonLd(settings)} />
    </>
  );
}
