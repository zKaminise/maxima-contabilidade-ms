import type { Metadata } from 'next';
import { env } from '@/lib/env';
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
  /** Usa o título sem o sufixo " | Máxima Contabilidade MS". */
  absoluteTitle?: boolean;
}): Metadata {
  const images = input.image ? [{ url: input.image }] : [{ url: '/images/equipe/equipe-logo.webp', width: 1600, height: 900 }];
  return {
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description: input.description,
    alternates: { canonical: input.path },
    robots: input.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: input.title,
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
    twitter: { card: 'summary_large_image', title: input.title, description: input.description },
  };
}

export function organizationJsonLd(s: SiteSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AccountingService',
    '@id': absoluteUrl('/#organizacao'),
    name: s.company.brand_name,
    alternateName: s.company.trade_name,
    legalName: s.company.legal_name,
    taxID: s.company.cnpj,
    foundingDate: s.company.founded_at,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/images/marca/logo-vertical.png'),
    image: absoluteUrl('/images/equipe/equipe-logo.webp'),
    telephone: s.contact.phone_e164,
    email: s.contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.address.street,
      addressLocality: s.address.city,
      addressRegion: s.address.state,
      postalCode: s.address.postal_code,
      addressCountry: s.address.country,
    },
    ...(s.address.latitude && s.address.longitude
      ? { geo: { '@type': 'GeoCoordinates', latitude: s.address.latitude, longitude: s.address.longitude } }
      : {}),
    areaServed: { '@type': 'State', name: 'Mato Grosso do Sul' },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: s.hours.days, opens: s.hours.opens, closes: s.hours.closes },
    ],
    contactPoint: [
      { '@type': 'ContactPoint', telephone: `+${s.contact.whatsapp_e164}`, contactType: 'customer service', availableLanguage: 'Portuguese' },
    ],
    sameAs: s.contact.instagram ? [`https://www.instagram.com/${s.contact.instagram}/`] : [],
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
