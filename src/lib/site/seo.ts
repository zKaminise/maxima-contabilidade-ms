import type { Metadata } from 'next';
import { env } from '@/lib/env';
import { SERVICES, SPECIALTIES } from '@/lib/site/content';
import type { SiteSettings } from '@/lib/site/settings';

export const SITE_NAME = 'Máxima Contabilidade MS';

export function absoluteUrl(path = '/') {
  return `${env.siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Metadados padrão de uma página: título, descrição, canonical e Open Graph. */
export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  type?: 'website' | 'article';
  publishedTime?: string | null;
  modifiedTime?: string | null;
  noindex?: boolean;
  /** Usa o título sem o sufixo " | Máxima Contabilidade". */
  absoluteTitle?: boolean;
  /** Título para compartilhamento (WhatsApp, redes), quando deve ser diferente do da aba. */
  socialTitle?: string;
}): Metadata {
  const socialTitle = input.socialTitle ?? input.title;
  const images = input.image
    ? [{ url: input.image }]
    : [{ url: '/images/og/maxima-og.jpg', width: 1200, height: 630, alt: 'Máxima Assessoria Contábil, escritório de contabilidade em Campo Grande (MS)' }];
  return {
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description: input.description,
    alternates: { canonical: input.path },
    robots: input.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: socialTitle,
      description: input.description,
      url: input.path,
      siteName: SITE_NAME,
      locale: 'pt_BR',
      type: input.type ?? 'website',
      images,
      ...(input.type === 'article'
        ? { publishedTime: input.publishedTime ?? undefined, modifiedTime: input.modifiedTime ?? undefined }
        : {}),
    },
    twitter: { card: 'summary_large_image', title: socialTitle, description: input.description, images: images.map((i) => i.url) },
  };
}

/** Frase que descreve a empresa em uma linha: usada no JSON-LD e no /llms.txt. */
export function companySummary(s: SiteSettings) {
  return `${s.company.trade_name} é um escritório de contabilidade consultiva em ${s.address.city} (${s.address.state}), fundado em ${s.company.founded_at.slice(0, 4)}. Cuida de abertura de empresas, impostos, planejamento tributário, folha de pagamento e Imposto de Renda, com especialidade em profissionais da saúde, produtores rurais, entidades sem fins lucrativos (sindicatos, igrejas e associações) e micro e pequenas empresas.`;
}

export function organizationJsonLd(s: SiteSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AccountingService',
    '@id': absoluteUrl('/#organizacao'),
    name: s.company.brand_name,
    alternateName: s.company.trade_name,
    description: companySummary(s),
    legalName: s.company.legal_name,
    taxID: s.company.cnpj,
    foundingDate: s.company.founded_at,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/images/marca/logo-vertical.png'),
    image: absoluteUrl('/images/og/maxima-og.jpg'),
    telephone: s.contact.phone_e164,
    email: s.contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${s.address.street} – ${s.address.district}`,
      addressLocality: s.address.city,
      addressRegion: s.address.state,
      postalCode: s.address.postal_code,
      addressCountry: s.address.country,
    },
    ...(s.address.latitude && s.address.longitude
      ? { geo: { '@type': 'GeoCoordinates', latitude: s.address.latitude, longitude: s.address.longitude } }
      : {}),
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.address.street}, ${s.address.city} - ${s.address.state}`)}`,
    areaServed: [
      { '@type': 'City', name: s.address.city },
      { '@type': 'Country', name: 'Brasil' },
    ],
    knowsAbout: [
      ...SPECIALTIES.map((sp) => sp.name),
      'Simples Nacional',
      'Lucro Presumido',
      'Lucro Real',
      'Receita Saúde',
      'Reforma tributária',
      'eSocial',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Serviços contábeis',
      itemListElement: SERVICES.map((service) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: service.title, description: service.text, url: absoluteUrl('/servicos') },
      })),
    },
    ...(s.team.length
      ? { employee: s.team.map((p) => ({ '@type': 'Person', name: p.name, jobTitle: p.role })) }
      : {}),
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: s.hours.days, opens: s.hours.opens, closes: s.hours.closes },
    ],
    contactPoint: [
      { '@type': 'ContactPoint', telephone: `+${s.contact.whatsapp_e164}`, contactType: 'customer service', availableLanguage: 'Portuguese' },
    ],
    sameAs: s.contact.instagram ? [`https://www.instagram.com/${s.contact.instagram}/`] : [],
  };
}

/** Dados do site: nome, idioma e a busca do glossário. */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#site'),
    name: SITE_NAME,
    url: absoluteUrl('/'),
    inLanguage: 'pt-BR',
    publisher: { '@id': absoluteUrl('/#organizacao') },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${absoluteUrl('/glossario')}?busca={busca}` },
      'query-input': 'required name=busca',
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}
