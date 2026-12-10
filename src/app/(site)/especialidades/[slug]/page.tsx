import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { ArticleCard } from '@/components/site/article-card';
import { ContactBand } from '@/components/site/contact-band';
import { FaqList } from '@/components/site/faq-list';
import { JsonLd } from '@/components/site/json-ld';
import { PageHeader } from '@/components/site/page-header';
import { getCategories, getFaq, listArticles } from '@/lib/data/content';
import { SPECIALTIES, type Specialty, getSpecialty } from '@/lib/site/content';
import { absoluteUrl, pageMetadata } from '@/lib/site/seo';
import { getSiteSettings } from '@/lib/site/settings';

/** Foto do banner de cada especialidade (origem em `docs/banners.md`). */
const BANNERS: Record<Specialty['slug'], { src: string; position: string }> = {
  'profissionais-da-saude': { src: '/images/banners/saude.webp', position: '50% 60%' },
  'contabilidade-rural': { src: '/images/banners/rural.webp', position: '50% 55%' },
  'terceiro-setor': { src: '/images/banners/terceiro-setor.webp', position: '50% 45%' },
  'micro-e-pequenas-empresas': { src: '/images/banners/pequenas-empresas.webp', position: '50% 40%' },
};

export function generateStaticParams() {
  return SPECIALTIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<'/especialidades/[slug]'>) {
  const { slug } = await params;
  const s = getSpecialty(slug);
  if (!s) return {};
  return pageMetadata({ title: s.title, description: s.description, path: `/especialidades/${s.slug}` });
}

export default function SpecialtyPage({ params }: PageProps<'/especialidades/[slug]'>) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-concrete" aria-hidden />}>
      <Specialty params={params} />
    </Suspense>
  );
}

async function Specialty({ params }: { params: PageProps<'/especialidades/[slug]'>['params'] }) {
  const { slug } = await params;
  const s = getSpecialty(slug);
  if (!s) notFound();

  const [settings, faq, categories] = await Promise.all([getSiteSettings(), getFaq(s.faqContext), getCategories()]);
  const category = s.blogCategory ? categories.find((c) => c.slug === s.blogCategory) : undefined;
  const articles = category ? (await listArticles({ categoryId: category.id, page: 1, perPage: 3 })).items : [];
  const whatsappHref = `https://wa.me/${settings.contact.whatsapp_e164}?text=${encodeURIComponent(s.whatsappMessage)}`;

  return (
    <>
      <PageHeader
        title={s.title}
        breadcrumbs={[
          { name: 'Especialidades', path: '/especialidades' },
          { name: s.name, path: `/especialidades/${s.slug}` },
        ]}
        image={BANNERS[s.slug].src}
        imagePosition={BANNERS[s.slug].position}
      >
        <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-on-navy-muted">
          {s.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <a href={whatsappHref} className="btn btn-primary mt-8" target="_blank" rel="noopener noreferrer">
          <WhatsappIcon size={18} />
          Chamar no WhatsApp
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      </PageHeader>

      <section aria-labelledby="como-ajudamos" className="container-site grid gap-12 py-16 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="como-ajudamos" className="text-[clamp(1.8rem,3.2vw,2.5rem)]">Como ajudamos</h2>
          <h3 className="mt-8 font-sans text-sm font-semibold text-ink">Para quem é</h3>
          <ul className="mt-3 space-y-2 text-muted">
            {s.audience.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:col-span-8">
          {s.services.map((service) => (
            <div key={service.title} className="border-t-[3px] border-ink pt-4">
              <dt className="font-display text-[1.25rem] leading-snug text-ink">{service.title}</dt>
              <dd className="mt-2 text-muted">{service.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="glossario-relacionado" className="bg-concrete">
        <div className="container-site grid gap-8 py-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 id="glossario-relacionado" className="text-[clamp(1.6rem,2.8vw,2.2rem)]">Termos que aparecem no seu dia a dia</h2>
            <p className="mt-3 text-muted">Consulte o significado no glossário contábil.</p>
          </div>
          <ul className="flex flex-wrap gap-3 lg:col-span-7">
            {s.glossaryQueries.map((q) => (
              <li key={q}>
                <Link
                  href={`/glossario?busca=${encodeURIComponent(q)}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-paper px-5 font-display text-lg text-ink hover:border-ink"
                >
                  {q}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {articles.length > 0 ? (
        <section aria-labelledby="artigos" className="container-site py-16 md:py-20">
          <h2 id="artigos" className="text-[clamp(1.8rem,3.2vw,2.5rem)]">Artigos sobre o tema</h2>
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      ) : null}

      {faq.length > 0 ? (
        <section aria-labelledby="duvidas" className="container-site grid gap-10 border-t border-line py-16 md:py-20 lg:grid-cols-12">
          <h2 id="duvidas" className="text-[clamp(1.8rem,3.2vw,2.5rem)] lg:col-span-4">Dúvidas frequentes</h2>
          <div className="lg:col-span-8">
            <FaqList items={faq} />
          </div>
        </section>
      ) : null}

      <section aria-label="Equipe" className="container-site pb-16">
        <Image
          src="/images/equipe/equipe-logo.webp"
          alt="Equipe da Máxima Assessoria Contábil em frente ao logotipo do escritório"
          width={1600}
          height={900}
          sizes="(min-width: 1280px) 76rem, 100vw"
          className="aspect-[21/9] w-full object-cover"
        />
      </section>

      <ContactBand settings={settings} message={s.whatsappMessage} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: s.title,
          description: s.description,
          serviceType: s.name,
          areaServed: { '@type': 'Country', name: 'Brasil' },
          provider: { '@id': absoluteUrl('/#organizacao') },
          url: absoluteUrl(`/especialidades/${s.slug}`),
        }}
      />
    </>
  );
}
