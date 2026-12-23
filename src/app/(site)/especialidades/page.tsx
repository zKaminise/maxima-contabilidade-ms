import Image from 'next/image';
import Link from 'next/link';
import { CheckList } from '@/components/site/check-list';
import { ContactBand } from '@/components/site/contact-band';
import { PageHeader } from '@/components/site/page-header';
import { SPECIALTIES } from '@/lib/site/content';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings } from '@/lib/site/settings';

export const metadata = pageMetadata({
  title: 'Especialidades',
  description:
    'Contabilidade especializada para profissionais da saúde, produtores rurais, terceiro setor e micro e pequenas empresas com escritório em Campo Grande.',
  path: '/especialidades',
});

export default async function SpecialtiesPage() {
  const settings = await getSiteSettings();
  return (
    <>
      <PageHeader
        title="Especialidades"
        intro="Atendemos quatro tipos de cliente com regras muito diferentes entre si. Conhecer cada setor é o que nos permite antecipar obrigações e encontrar economia real."
        breadcrumbs={[{ name: 'Especialidades', path: '/especialidades' }]}
        image="/images/banners/especialidades.webp"
        imagePosition="50% 45%"
      >
      </PageHeader>
      <div className="container-site py-14 md:py-20">
        <ul className="grid gap-x-12 gap-y-14 md:grid-cols-2">
          {SPECIALTIES.map((s) => (
            <li key={s.slug} className="flex flex-col">
              <div className="relative aspect-[16/9] overflow-hidden bg-concrete">
                <Image
                  src={s.image.src}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 36rem, 100vw"
                  className="object-cover"
                  style={{ objectPosition: s.image.banner }}
                />
              </div>
              <h2 className="border-t-[3px] border-ink pt-5 text-[clamp(1.7rem,3vw,2.3rem)]">
                <Link href={`/especialidades/${s.slug}`} className="hover:link-double">{s.name}</Link>
              </h2>
              <p className="mt-3 text-lg text-muted">{s.short}</p>
              <CheckList items={s.services.map((service) => service.title)} className="mt-5 space-y-2 text-[1.0625rem]" />
              <Link href={`/especialidades/${s.slug}`} className="link-double mt-6 inline-block self-start font-semibold text-ink">
                Conhecer {s.name.toLowerCase()}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <ContactBand settings={settings} />
    </>
  );
}
