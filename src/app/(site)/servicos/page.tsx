import { CheckList } from '@/components/site/check-list';
import { ContactBand } from '@/components/site/contact-band';
import { PageHeader } from '@/components/site/page-header';
import { SpecialtyPanels } from '@/components/site/specialty-panels';
import { SERVICES } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings } from '@/lib/site/settings';

export const metadata = pageMetadata({
  title: 'Serviços contábeis',
  description:
    'Abertura de empresas, planejamento tributário, contabilidade, departamento fiscal e pessoal, Imposto de Renda e consultoria contábil em Campo Grande (MS).',
  path: '/servicos',
});

export default async function ServicesPage() {
  const settings = await getSiteSettings();
  return (
    <>
      <PageHeader
        title="Serviços contábeis"
        intro="Contabilidade completa para empresas, profissionais e entidades, com áreas separadas para contábil, fiscal e departamento pessoal."
        breadcrumbs={[{ name: 'Serviços', path: '/servicos' }]}
        image="/images/banners/servicos.webp"
        imagePosition="50% 70%"
      >
      </PageHeader>
      <div className="container-site py-14 md:py-20">
        <div className="divide-y divide-line border-y border-line">
          {SERVICES.map((service) => (
            <section key={service.title} className="grid gap-4 py-10 md:grid-cols-12 md:gap-8" aria-labelledby={`s-${service.title}`}>
              <h2 id={`s-${service.title}`} className="text-[clamp(1.6rem,2.8vw,2.15rem)] md:col-span-5">{service.title}</h2>
              <div className="md:col-span-7">
                <p className="text-lg text-text">{service.text}</p>
                <CheckList items={service.items} className="mt-4 grid gap-x-8 gap-y-2 text-muted sm:grid-cols-2" />
              </div>
            </section>
          ))}
        </div>

        <section aria-labelledby="por-setor" className="mt-16">
          <h2 id="por-setor" className="text-[clamp(1.6rem,2.8vw,2.15rem)]">Serviços por setor</h2>
          <SpecialtyPanels className="mt-8" />
        </section>
      </div>
      <ContactBand
        settings={settings}
        message="Olá! Vim do site e gostaria de um orçamento para a contabilidade da minha empresa."
      />
    </>
  );
}
