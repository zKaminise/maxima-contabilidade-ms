import Link from 'next/link';
import { GlossarySearchForm } from '@/components/site/glossary-search-form';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { getSiteSettings, whatsappUrl } from '@/lib/site/settings';

// O Next.js já adiciona <meta name="robots" content="noindex"> às respostas 404.
export const metadata = { title: 'Página não encontrada' };

export default async function NotFound() {
  const settings = await getSiteSettings();
  return (
    <>
      <SiteHeader whatsappHref={whatsappUrl(settings)} whatsappLabel={settings.contact.whatsapp} />
      <main id="conteudo" className="flex-1">
        <div className="container-site grid gap-12 py-20 md:py-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-serif text-[clamp(4rem,10vw,7rem)] leading-none text-gold" aria-hidden>404</p>
            <h1 className="mt-6 text-[clamp(2rem,4.4vw,3.2rem)]">Esta página não existe ou mudou de endereço</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              O site da Máxima foi renovado e alguns endereços mudaram. Procure o assunto no glossário, veja os artigos do
              blog ou volte para a página inicial.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-ink">Ir para a página inicial</Link>
              <Link href="/blog" className="btn btn-outline">Ver o blog</Link>
            </div>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-10">
            <GlossarySearchForm />
          </div>
        </div>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
