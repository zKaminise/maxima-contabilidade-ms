import type { MetadataRoute } from 'next';
import { isTemporaryHost } from '@/lib/site/indexing';
import { absoluteUrl } from '@/lib/site/seo';

export default function robots(): MetadataRoute.Robots {
  const isProduction = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : process.env.NODE_ENV === 'production';
  if (!isProduction || isTemporaryHost(process.env.NEXT_PUBLIC_SITE_URL)) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/admin/', '/auth/'] }],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
