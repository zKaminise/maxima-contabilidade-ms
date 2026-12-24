import { ContactBand } from '@/components/site/contact-band';
import { FaqList } from '@/components/site/faq-list';
import { PageHeader } from '@/components/site/page-header';
import { getFaq } from '@/lib/data/content';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings } from '@/lib/site/settings';

export const metadata = pageMetadata({
  title: 'Perguntas frequentes',
  description: 'Respostas para as dúvidas mais comuns sobre contabilidade para saúde, setor rural, entidades sem fins lucrativos e pequenas empresas.',
  path: '/perguntas-frequentes',
});

export default async function FaqPage() {
  const [settings, faq] = await Promise.all([getSiteSettings(), getFaq()]);
  return (
    <>
      <PageHeader
        title="Perguntas frequentes"
        intro="Se a sua dúvida não estiver aqui, fale com a equipe pelo WhatsApp."
        breadcrumbs={[{ name: 'Perguntas frequentes', path: '/perguntas-frequentes' }]}
        image="/images/banners/perguntas-frequentes.webp"
        imagePosition="50% 35%"
      />
      <div className="container-site py-14 md:py-20">
        <div className="max-w-4xl">
          {faq.length ? <FaqList items={faq} /> : <p className="text-muted">Nenhuma pergunta cadastrada no momento.</p>}
        </div>
      </div>
      <ContactBand settings={settings} />
    </>
  );
}
