import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { isSameOriginPath } from '@/lib/content/sanitize';
import { publicDb } from '@/lib/supabase/public';

export const REDIRECTS_TAG = 'redirects';

/** Mapa de redirecionamentos ativos (slugs alterados e URLs legadas sem conteúdo). */
export async function getRedirectMap(): Promise<Record<string, { to: string; status: number }>> {
  'use cache';
  cacheTag(REDIRECTS_TAG);
  cacheLife('hours');
  const { data } = await publicDb().from('redirects').select('source_path, destination_path, status_code').eq('active', true).limit(5000);
  return Object.fromEntries((data ?? []).map((r) => [r.source_path, { to: r.destination_path, status: r.status_code }]));
}

/** Só segue destinos do próprio site: um registro com `//outro.com` não vira redirecionamento aberto. */
export async function findRedirect(path: string) {
  const map = await getRedirectMap();
  const target = map[path];
  return target && isSameOriginPath(target.to) ? target : null;
}
