import type { SupabaseClient } from '@supabase/supabase-js';
import { COVER_HEIGHT, COVER_WIDTH, COVERS, coverUrl } from '@/lib/content/covers';
import type { Database } from '@/types/database';

type Db = SupabaseClient<Database>;

/** Separa as fotos que vêm com o site das enviadas pela equipe (bucket `media`). */
const BUCKET = 'site';

/** `ids`: registro de cada foto na biblioteca. `recent`: as dos últimos artigos, para não repetir. */
export type CoverLibrary = { ids: Map<string, string>; recent: string[] };

const idFromUrl = (url: string): string | undefined => COVERS.find((c) => coverUrl(c.id) === url)?.id;

/**
 * Registra as fotos do site na biblioteca de imagens, com a sessão da equipe. Pode rodar quantas vezes
 * for: só entram as que faltam. Sem isso o robô publica do mesmo jeito e o site escolhe a capa na hora.
 */
export async function registerCovers(db: Db): Promise<void> {
  const { error } = await db.from('media_assets').upsert(
    COVERS.map((c) => ({
      bucket: BUCKET,
      storage_path: `capas/${c.id}.webp`,
      public_url: coverUrl(c.id),
      file_name: `${c.id}.webp`,
      mime_type: 'image/webp',
      file_size: c.bytes,
      width: COVER_WIDTH,
      height: COVER_HEIGHT,
      alt_text: c.alt,
      source: 'Unsplash',
      license: 'Licença Unsplash',
      // Data antiga de propósito: na escolha de imagens, as que a equipe enviou aparecem primeiro.
      created_at: '2026-12-01T00:00:00Z',
    })),
    { onConflict: 'bucket,storage_path', ignoreDuplicates: true },
  );
  if (error) console.warn('[robo-do-blog] não registrou as fotos de capa:', error.code);
}

export async function loadCovers(db: Db): Promise<CoverLibrary> {
  const [library, latest] = await Promise.all([
    db.from('media_assets').select('id, public_url').eq('bucket', BUCKET),
    db.from('articles').select('cover:media_assets!articles_cover_image_id_fkey(public_url)').not('cover_image_id', 'is', null).order('published_at', { ascending: false }).limit(12),
  ]);
  const ids = new Map<string, string>();
  for (const row of library.data ?? []) {
    const id = idFromUrl(row.public_url);
    if (id) ids.set(id, row.id);
  }
  const covers = (latest.data ?? []) as unknown as { cover: { public_url: string } | null }[];
  return { ids, recent: covers.flatMap((a) => (a.cover && idFromUrl(a.cover.public_url)) || []) };
}
