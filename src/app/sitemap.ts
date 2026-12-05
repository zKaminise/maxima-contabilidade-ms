import type { MetadataRoute } from 'next';
import { getArticleSlugs, getTermSlugs } from '@/lib/data/content';
import { SPECIALTIES } from '@/lib/site/content';
import { absoluteUrl } from '@/lib/site/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, terms] = await Promise.all([getArticleSlugs(), getTermSlugs()]);
  const statics = ['/', '/sobre', '/servicos', '/especialidades', '/blog', '/glossario', '/links-uteis', '/perguntas-frequentes', '/contato', '/politica-de-privacidade'];
  return [
    ...statics.map((path) => ({ url: absoluteUrl(path), changeFrequency: 'monthly' as const, priority: path === '/' ? 1 : 0.7 })),
    ...SPECIALTIES.map((s) => ({ url: absoluteUrl(`/especialidades/${s.slug}`), changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...articles.map((a) => ({ url: absoluteUrl(`/blog/${a.slug}`), lastModified: a.updated_at, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...terms.map((t) => ({ url: absoluteUrl(`/glossario/${t.slug}`), lastModified: t.updated_at, changeFrequency: 'yearly' as const, priority: 0.5 })),
  ];
}
