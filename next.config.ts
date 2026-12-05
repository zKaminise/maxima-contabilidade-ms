import type { NextConfig } from 'next';
import { isTemporaryHost } from './src/lib/site/indexing';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://example.supabase.co';
const supabaseHost = new URL(supabaseUrl).host;
const isDev = process.env.NODE_ENV !== 'production';
const noindexEverywhere = isTemporaryHost(process.env.NEXT_PUBLIC_SITE_URL);

/**
 * Política de segurança de conteúdo. O site é pré-renderizado (sem nonce), por
 * isso scripts inline do Next.js são permitidos; nenhum script de terceiros é
 * carregado. Imagens e API vêm apenas do próprio domínio e do Supabase.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://${supabaseHost}`,
  "font-src 'self'",
  `connect-src 'self' https://${supabaseHost} wss://${supabaseHost}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

/** Posts do site anterior ficavam na raiz do domínio; agora ficam em /blog. */
const LEGACY_POSTS = [
  'imposto-de-renda-2025-quem-precisa-declarar-e-como-a-maxima-contabilidade-pode-ajudar-2',
  'imposto-de-renda-2025-quem-precisa-declarar-e-como-a-maxima-contabilidade-pode-ajudar',
  'documentos-contabeis-e-legais-tudo-o-que-sua-empresa-precisa-saber',
  'nova-obrigatoriedade-da-receita-federal-como-o-receita-saude-impacta-profissionais-da-saude-e-como-se-adequar',
  'cansado-de-tantos-impostos-saiba-como-reduzir-faca-uma-analise-tributaria-agora',
  'receita-saude-saiba-como-pagar-menos-impostos-e-ver-sua-clinica-crescer',
  'reforma-tributaria-voce-esta-preparado-saiba-como-se-adequar',
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    // forbidden() no painel para quem está logado mas não tem papel ativo.
    authInterrupts: true,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/**' }],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      // Endereço temporário (*.vercel.app): nada é indexado até o domínio definitivo.
      ...(noindexEverywhere ? [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }] : []),
    ];
  },
  // Redirecionamentos permanentes (308) das URLs do site anterior.
  // Lista completa e justificativas: docs/legacy-url-mapping.csv.
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
      { source: '/Home', destination: '/', permanent: true },
      { source: '/bio', destination: '/sobre', permanent: true },
      { source: '/links', destination: '/links-uteis', permanent: true },
      { source: '/crcs-estaduais', destination: '/links-uteis#conselhos', permanent: true },
      { source: '/pagina-de-glossario', destination: '/glossario', permanent: true },
      { source: '/alfabeto/:letra([a-zA-Z])', destination: '/glossario?letra=:letra', permanent: true },
      { source: '/category/:categoria(receita-saude|imposto-de-renda|mei)', destination: '/blog?categoria=:categoria', permanent: true },
      { source: '/category/:categoria', destination: '/blog', permanent: true },
      { source: '/author/:autor', destination: '/blog', permanent: true },
      { source: '/feed', destination: '/blog', permanent: false },
      ...LEGACY_POSTS.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true })),
    ];
  },
};

export default nextConfig;
