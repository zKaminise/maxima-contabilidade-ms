'use client';

import { useRef, useState, type DragEvent } from 'react';
import { toast } from 'sonner';
import { ImagePlus, Images, Trash2, Upload } from 'lucide-react';
import { MediaPicker, type PickedMedia } from '@/components/admin/media-picker';
import { uploadImage } from '@/lib/media/upload-client';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif';

/**
 * Imagem de capa do artigo: envia do computador (clique, arrastar ou Ctrl+V) ou reaproveita
 * uma imagem já enviada. A descrição é opcional.
 */
export function CoverInput({
  cover,
  alt,
  onChange,
  onAltChange,
  emptyLabel = 'Enviar imagem de capa',
}: {
  cover: PickedMedia | null;
  alt: string;
  onChange: (media: PickedMedia | null) => void;
  onAltChange: (value: string) => void;
  emptyLabel?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const send = async (file: File | undefined) => {
    if (!file || uploading) return;
    setUploading(true);
    try {
      const a = await uploadImage({ file });
      onChange({ id: a.id, public_url: a.public_url, alt_text: a.alt_text, width: a.width, height: a.height, caption: a.caption });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível enviar a imagem. Tente de novo.');
    } finally {
      setUploading(false);
    }
  };

  const fromList = (files: FileList | null | undefined) => Array.from(files ?? []).find((f) => f.type.startsWith('image/'));

  const dropProps = {
    onDragOver: (e: DragEvent) => {
      if (!Array.from(e.dataTransfer.types).includes('Files')) return;
      e.preventDefault();
      setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      void send(fromList(e.dataTransfer.files));
    },
  };

  return (
    <div
      onPaste={(e) => {
        const file = fromList(e.clipboardData.files);
        if (!file) return;
        e.preventDefault();
        void send(file);
      }}
    >
      <input
        ref={fileRef}
        type="file"
        accept={ACCEPT}
        hidden
        aria-hidden
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          void send(file);
        }}
      />

      {cover ? (
        <div {...dropProps}>
          <div className={`relative overflow-hidden rounded ${dragOver ? 'ring-2 ring-ink ring-offset-2' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover.public_url} alt="" className="aspect-[16/10] w-full object-cover" />
            {uploading ? <p className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm text-ink" role="status">Enviando imagem…</p> : null}
          </div>
          <label htmlFor="f-cover-alt" className="mt-3 block text-sm font-medium text-ink">Descrição da imagem (opcional)</label>
          <p className="text-xs text-muted">Ajuda quem usa leitor de tela e o Google.</p>
          <textarea id="f-cover-alt" className="field mt-1.5 text-sm" rows={2} maxLength={300} value={alt} onChange={(e) => onAltChange(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
              <Upload aria-hidden size={14} /> Trocar
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPickerOpen(true)}>
              <Images aria-hidden size={14} /> Já enviadas
            </button>
            <button type="button" className="btn btn-outline btn-sm text-danger" onClick={() => onChange(null)}>
              <Trash2 aria-hidden size={14} /> Remover
            </button>
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            {...dropProps}
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className={`flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded border border-dashed px-4 text-center text-sm hover:border-ink hover:text-ink ${dragOver ? 'border-ink bg-lilac text-ink' : 'border-line-strong text-muted'}`}
          >
            <ImagePlus aria-hidden size={22} />
            <span className="font-medium">{uploading ? 'Enviando imagem…' : emptyLabel}</span>
            <span className="text-xs">Clique, arraste a imagem para cá ou cole com Ctrl+V.</span>
          </button>
          <button type="button" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted underline hover:text-ink" onClick={() => setPickerOpen(true)}>
            <Images aria-hidden size={14} /> Usar uma imagem já enviada
          </button>
        </>
      )}

      <MediaPicker open={pickerOpen} onClose={() => setPickerOpen(false)} title="Imagens já enviadas" onPick={(m) => onChange(m)} />
    </div>
  );
}
