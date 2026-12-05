'use client';

import { useCallback, useEffect, useState } from 'react';
import { ImagePlus, Search, Upload } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import { uploadImage } from '@/lib/media/upload-client';
import { browserDb } from '@/lib/supabase/browser';
import type { MediaAssetRow } from '@/types/database';

export type PickedMedia = Pick<MediaAssetRow, 'id' | 'public_url' | 'alt_text' | 'width' | 'height' | 'caption'>;

/** Biblioteca de mídia em diálogo: buscar, enviar e escolher uma imagem. */
export function MediaPicker({ open, onClose, onPick, title = 'Escolher imagem' }: { open: boolean; onClose: () => void; onPick: (media: PickedMedia) => void; title?: string }) {
  const [items, setItems] = useState<MediaAssetRow[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<MediaAssetRow | null>(null);
  const [alt, setAlt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [newAlt, setNewAlt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    let request = browserDb().from('media_assets').select('*').order('created_at', { ascending: false }).limit(60);
    if (q.trim()) request = request.or(`file_name.ilike.%${q.replace(/[%_,()]/g, '')}%,alt_text.ilike.%${q.replace(/[%_,()]/g, '')}%`);
    const { data } = await request;
    setItems(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => void load(query), 250);
    return () => clearTimeout(t);
  }, [open, query, load]);

  const choose = (item: MediaAssetRow) => {
    setSelected(item);
    setAlt(item.alt_text);
  };

  const confirm = () => {
    if (!selected) return;
    if (!alt.trim()) {
      setError('Escreva o texto alternativo antes de usar a imagem.');
      return;
    }
    onPick({ id: selected.id, public_url: selected.public_url, alt_text: alt.trim(), width: selected.width, height: selected.height, caption: selected.caption });
    setSelected(null);
    setError(null);
    onClose();
  };

  const send = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const asset = await uploadImage({ file, altText: newAlt });
      setItems((prev) => [asset, ...prev]);
      choose(asset);
      setFile(null);
      setNewAlt('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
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
          <button type="button" className="btn btn-ink btn-sm" onClick={confirm} disabled={!selected}>Usar imagem</button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div>
          <label className="relative block">
            <span className="sr-only">Buscar na biblioteca</span>
            <Search aria-hidden size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome ou descrição" className="field pl-9" />
          </label>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4" aria-busy={loading}>
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => choose(item)}
                aria-pressed={selected?.id === item.id}
                className="group relative aspect-square overflow-hidden rounded-md border border-line bg-lilac aria-pressed:ring-2 aria-pressed:ring-ink aria-pressed:ring-offset-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.public_url} alt={item.alt_text} loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          {!loading && items.length === 0 ? <p className="mt-6 text-muted">Nenhuma imagem encontrada. Envie a primeira ao lado.</p> : null}
        </div>

        <div className="space-y-6">
          <section aria-labelledby="enviar-imagem" className="rounded-md border border-line p-4">
            <h3 id="enviar-imagem" className="flex items-center gap-2 font-sans text-sm font-semibold"><Upload aria-hidden size={16} /> Enviar nova imagem</h3>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-3 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-lilac file:px-3 file:py-2 file:text-ink" />
            <label className="mt-3 block text-sm">
              Texto alternativo (obrigatório)
              <input value={newAlt} onChange={(e) => setNewAlt(e.target.value)} maxLength={300} className="field mt-1" placeholder="Ex.: Contadora analisando documentos fiscais" />
            </label>
            <p className="mt-1 text-xs text-muted">A imagem é otimizada automaticamente (WebP, até 1920 px de largura).</p>
            <button type="button" className="btn btn-ink btn-sm mt-3 w-full" onClick={send} disabled={!file || uploading}>
              <ImagePlus aria-hidden size={16} /> {uploading ? 'Enviando…' : 'Enviar'}
            </button>
          </section>

          {selected ? (
            <section aria-labelledby="imagem-escolhida">
              <h3 id="imagem-escolhida" className="font-sans text-sm font-semibold">Imagem escolhida</h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selected.public_url} alt="" className="mt-2 aspect-video w-full rounded-md object-cover" />
              <label className="mt-3 block text-sm">
                Texto alternativo
                <textarea value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={300} rows={3} className="field mt-1" />
              </label>
            </section>
          ) : null}
          {error ? <p role="alert" className="rounded-md bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      </div>
    </Modal>
  );
}
