import Link from 'next/link';
import { ContactBand } from '@/components/site/contact-band';
import { PageHeader } from '@/components/site/page-header';
import { WhatsappButton } from '@/components/site/whatsapp-button';
import { SERVICES, SPECIALTIES } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings, whatsappTextUrl } from '@/lib/site/settings';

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
        <WhatsappButton
          href={whatsappTextUrl(settings, 'Olá! Vim do site e gostaria de um orçamento para a contabilidade da minha empresa.')}
          label="Pedir um orçamento pelo WhatsApp"
          className="mt-8"
        />
      </PageHeader>
      <div className="container-site py-14 md:py-20">
        <div className="divide-y divide-line border-y border-line">
          {SERVICES.map((service) => (
            <section key={service.title} className="grid gap-4 py-10 md:grid-cols-12 md:gap-8" aria-labelledby={`s-${service.title}`}>
              <h2 id={`s-${service.title}`} className="text-[clamp(1.6rem,2.8vw,2.15rem)] md:col-span-5">{service.title}</h2>
              <div className="md:col-span-7">
                <p className="text-lg text-text">{service.text}</p>
                <ul className="mt-4 grid gap-x-8 gap-y-2 text-muted sm:grid-cols-2">
                  {service.items.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span aria-hidden className="mt-[0.75em] h-px w-4 shrink-0 bg-gold" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>

        <section aria-labelledby="por-setor" className="mt-16">
          <h2 id="por-setor" className="text-[clamp(1.6rem,2.8vw,2.15rem)]">Serviços por setor</h2>
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-lg">
            {SPECIALTIES.map((s) => (
              <li key={s.slug}>
                <Link href={`/especialidades/${s.slug}`} className="link-double text-ink">{s.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ContactBand settings={settings} />
    </>
  );
}
