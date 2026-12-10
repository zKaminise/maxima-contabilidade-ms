import type { Metadata, Viewport } from 'next';
import { Archivo, Newsreader, Schibsted_Grotesk } from 'next/font/google';
import { env } from '@/lib/env';
import './globals.css';

const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
});

// Site público: Archivo com eixo de largura (títulos semiexpandidos, como letreiro de fachada).
const archivo = Archivo({
  variable: '--font-archivo',
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
});

const schibsted = Schibsted_Grotesk({
  variable: '--font-schibsted',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: 'Máxima Contabilidade',
    template: '%s | Máxima Contabilidade',
  },
  description:
    'Escritório de contabilidade em Campo Grande (MS) especializado em profissionais da saúde, produtores rurais, terceiro setor e micro e pequenas empresas.',
  applicationName: 'Máxima Contabilidade MS',
  formatDetection: { telephone: false, email: false, address: false },
  // Sinais de localização para buscadores locais (Campo Grande, MS).
  other: {
    'geo.region': 'BR-MS',
    'geo.placename': 'Campo Grande',
  },
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Máxima Contabilidade MS' },
};

export const viewport: Viewport = {
  themeColor: '#13243f',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${newsreader.variable} ${schibsted.variable}`}>
      <body className="min-h-dvh flex flex-col">{children}</body>
    </html>
  );
}
