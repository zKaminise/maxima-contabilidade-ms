import type { Metadata } from 'next';
import { AdminHeader } from '../../_components/ui';
import { MediaLibrary } from './media-library';

export const instant = false;
export const metadata: Metadata = { title: 'Mídia' };

export default function MediaPage() {
  return (
    <>
      <AdminHeader
        title="Mídia"
        description="Imagens usadas como capa dos artigos e dentro dos textos. Toda imagem precisa de um texto alternativo, lido por quem usa leitor de tela."
      />
      <MediaLibrary />
    </>
  );
}
