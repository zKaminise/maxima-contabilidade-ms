import type { MetadataRoute } from 'next';

/** Manifesto do site: nome e ícones ao salvar o site na tela inicial do celular. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Máxima Contabilidade MS',
    short_name: 'Máxima',
    description: 'Escritório de contabilidade em Campo Grande (MS).',
    lang: 'pt-BR',
    start_url: '/',
    display: 'browser',
    background_color: '#fcfcfd',
    theme_color: '#243b5e',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
