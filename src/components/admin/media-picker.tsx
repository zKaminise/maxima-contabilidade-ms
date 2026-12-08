'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import { browserDb } from '@/lib/supabase/browser';
import type { MediaAssetRow } from '@/types/database';

export type PickedMedia = Pick<MediaAssetRow, 'id' | 'public_url' | 'alt_text' | 'width' | 'height' | 'caption'>;

/** Escolher uma imagem que já foi enviada antes (para reaproveitar como capa). */
export function MediaPicker({ open, onClose, onPick, title = 'Imagens já enviadas' }: { open: boolean; onClose: () => void; onPick: (media: PickedMedia) => void; title?: string }) {
  const [items, setItems] = useState<MediaAssetRow[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<MediaAssetRow | null>(null);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    let request = browserDb().from('media_assets').select('*').order('created_at', { ascending: false }).limit(60);
    const safe = q.replace(/[%_,()]/g, '').trim();
    if (safe) request = request.or(`file_name.ilike.%${safe}%,alt_text.ilike.%${safe}%`);
    const { data } = await request;
    setItems(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => void load(query), 250);
    return () => clearTimeout(t);
  }, [open, query, load]);

  const use = (item: MediaAssetRow | null) => {
    if (!item) return;
    onPick({ id: item.id, public_url: item.public_url, alt_text: item.alt_text, width: item.width, height: item.height, caption: item.caption });
    setSelected(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-ink btn-sm" onClick={() => use(selected)} disabled={!selected}>Usar imagem</button>
        </>
      }
    >
      <label className="relative block">
        <span className="sr-only">Buscar imagem</span>
        <Search aria-hidden size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar pelo nome do arquivo ou descrição" className="field pl-9" />
      </label>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4" aria-busy={loading}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            onDoubleClick={() => use(item)}
            aria-pressed={selected?.id === item.id}
            aria-label={item.alt_text || item.file_name}
            className="group relative aspect-square overflow-hidden rounded-md border border-line bg-lilac aria-pressed:ring-2 aria-pressed:ring-ink aria-pressed:ring-offset-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.public_url} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      {!loading && items.length === 0 ? (
        <p className="mt-6 text-muted">{query ? 'Nenhuma imagem encontrada com essa busca.' : 'Nenhuma imagem enviada ainda. Use “Enviar imagem de capa”.'}</p>
      ) : null}
    </Modal>
  );
}
