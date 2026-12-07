import Image from 'next/image';
import { ContactBand } from '@/components/site/contact-band';
import { formatDate } from '@/components/site/format';
import { PageHeader } from '@/components/site/page-header';
import { WhatsappButton } from '@/components/site/whatsapp-button';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings, whatsappUrl } from '@/lib/site/settings';

export const metadata = pageMetadata({
  title: 'Sobre a Máxima',
  description:
    'Conheça a Máxima Assessoria Contábil: escritório de contabilidade em Campo Grande (MS) desde 2013. Missão, visão, valores e equipe.',
  path: '/sobre',
});

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const { institutional, team, company, address } = settings;
  return (
    <>
      <PageHeader
        title={`Escritório de contabilidade em Campo Grande desde ${company.founded_at.slice(0, 4)}`}
        breadcrumbs={[{ name: 'Sobre', path: '/sobre' }]}
      >
        <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-text">
          <p>
            A Máxima Assessoria Contábil atua em Campo Grande (MS), com atendimento em todo o estado. Oferecemos
            soluções contábeis para profissionais da saúde, produtores rurais, entidades do terceiro setor e micro e
            pequenas empresas que precisam de mais do que uma contabilidade comum.
          </p>
          <p>
            Com sede na {address.street}, na {address.district}, trabalhamos com consultoria contábil estratégica,
            planejamento tributário, gestão de impostos e abertura e fechamento de empresas.
          </p>
        </div>
        <WhatsappButton href={whatsappUrl(settings)} className="mt-8" />
      </PageHeader>

      <section className="container-site py-16 md:py-20" aria-label="Fotos do escritório">
        <div className="grid gap-4 md:grid-cols-12">
          <Image
            src="/images/equipe/equipe-logo.webp"
            alt="Equipe da Máxima reunida em frente ao logotipo do escritório"
            width={1600}
            height={900}
            sizes="(min-width: 768px) 58vw, 100vw"
            className="h-full w-full object-cover md:col-span-7"
          />
          <Image
            src="/images/equipe/equipe-recepcao.webp"
            alt="Equipe da Máxima na recepção do escritório"
            width={1100}
            height={1375}
            sizes="(min-width: 768px) 40vw, 100vw"
            className="aspect-[4/5] w-full object-cover md:col-span-5"
          />
        </div>
      </section>

      {institutional.mission || institutional.vision ? (
        <section aria-labelledby="missao" className="bg-lilac">
          <div className="container-site grid gap-12 py-16 md:grid-cols-2 md:py-20">
            {institutional.mission ? (
              <div>
                <h2 id="missao" className="text-[clamp(1.7rem,3vw,2.3rem)]">Missão</h2>
                <p className="mt-4 font-serif text-[1.3rem] leading-relaxed text-text">{institutional.mission}</p>
              </div>
            ) : null}
            {institutional.vision ? (
              <div>
                <h2 className="text-[clamp(1.7rem,3vw,2.3rem)]">Visão</h2>
                <p className="mt-4 font-serif text-[1.3rem] leading-relaxed text-text">{institutional.vision}</p>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {institutional.values.length > 0 ? (
        <section aria-labelledby="valores" className="container-site py-16 md:py-20">
          <h2 id="valores" className="text-[clamp(1.7rem,3vw,2.3rem)]">Valores</h2>
          <dl className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {institutional.values.map((v) => (
              <div key={v.title} className="border-t-[3px] border-double border-gold pt-4">
                <dt className="font-serif text-[1.35rem] text-ink">{v.title}</dt>
                <dd className="mt-2 text-muted">{v.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {team.length > 0 ? (
        <section aria-labelledby="equipe" className="border-t border-line">
          <div className="container-site py-16 md:py-20">
            <h2 id="equipe" className="text-[clamp(1.7rem,3vw,2.3rem)]">Equipe</h2>
            <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {team.map((person) => (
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

      <section aria-labelledby="dados" className="container-site pb-16">
        <h2 id="dados" className="font-sans text-base font-semibold text-ink">Dados da empresa</h2>
        <dl className="mt-4 grid gap-x-10 gap-y-3 text-[0.98rem] sm:grid-cols-3">
          <div><dt className="text-muted">Razão social</dt><dd>{company.legal_name}</dd></div>
          <div><dt className="text-muted">CNPJ</dt><dd>{company.cnpj}</dd></div>
          <div><dt className="text-muted">Fundação</dt><dd>{formatDate(company.founded_at)}</dd></div>
        </dl>
      </section>

      <ContactBand settings={settings} />
    </>
  );
}
