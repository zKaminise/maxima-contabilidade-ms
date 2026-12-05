'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { ImagePlus, Search, Trash2, Upload } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import { uploadImage } from '@/lib/media/upload-client';
import { browserDb } from '@/lib/supabase/browser';
import type { MediaAssetRow } from '@/types/database';
import { deleteMediaAction, mediaUsageAction, updateMediaAction, type MediaUsage } from './actions';

const PAGE = 48;

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.round(bytes / 1024)} KB`;
}

export function MediaLibrary() {
  const [items, setItems] = useState<MediaAssetRow[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [selected, setSelected] = useState<MediaAssetRow | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const load = useCallback(async (q: string, offset = 0) => {
    setLoading(true);
    const clean = q.replace(/[%_,()]/g, '').trim();
    let req = browserDb().from('media_assets').select('*').order('created_at', { ascending: false }).range(offset, offset + PAGE - 1);
    if (clean) req = req.or(`file_name.ilike.%${clean}%,alt_text.ilike.%${clean}%,caption.ilike.%${clean}%`);
    const { data } = await req;
    setItems((prev) => (offset ? [...prev, ...(data ?? [])] : data ?? []));
    setHasMore((data?.length ?? 0) === PAGE);
    setLoading(false);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(query), 250);
    return () => clearTimeout(t);
  }, [query, load]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[16rem] flex-1">
          <span className="sr-only">Buscar imagens</span>
          <Search aria-hidden size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" className="field pl-9" placeholder="Buscar por nome, descrição ou legenda" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className="btn btn-ink" onClick={() => setUploadOpen(true)}>
          <Upload aria-hidden size={18} /> Enviar imagens
        </button>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" aria-busy={loading}>
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setSelected(item)}
              className="group block w-full text-left"
            >
              <span className="block aspect-square overflow-hidden rounded-md border border-line bg-lilac">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.public_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]" />
              </span>
              <span className="mt-1.5 line-clamp-2 text-xs text-text group-hover:underline">{item.alt_text || item.file_name}</span>
            </button>
          </li>
        ))}
      </ul>
      {!loading && items.length === 0 ? (
        <div className="mt-6 rounded-md border border-dashed border-line-strong bg-white px-6 py-12 text-center">
          <p className="font-serif text-xl text-ink">{query ? 'Nenhuma imagem encontrada.' : 'A biblioteca está vazia.'}</p>
          <p className="mt-2 text-sm text-muted">{query ? 'Tente outra palavra.' : 'Envie imagens para usar como capa ou dentro dos textos.'}</p>
        </div>
      ) : null}
      {hasMore ? (
        <div className="mt-8 text-center">
          <button type="button" className="btn btn-outline" onClick={() => void load(query, items.length)} disabled={loading}>
            {loading ? 'Carregando…' : 'Carregar mais'}
          </button>
        </div>
      ) : null}

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(asset) => setItems((prev) => [asset, ...prev])}
      />
      {selected ? (
        <DetailModal
          key={selected.id}
          item={selected}
        onClose={() => setSelected(null)}
        onSaved={(updated) => {
          setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
          setSelected(null);
        }}
          onDeleted={(id) => {
            setItems((prev) => prev.filter((i) => i.id !== id));
            setSelected(null);
          }}
        />
      ) : null}
    </div>
  );
}

type Pending = { key: string; file: File; preview: string; alt: string; status: 'waiting' | 'sending' | 'done' | 'error'; error?: string };

function UploadModal({ open, onClose, onUploaded }: { open: boolean; onClose: () => void; onUploaded: (asset: MediaAssetRow) => void }) {
  const [files, setFiles] = useState<Pending[]>([]);
  const [busy, setBusy] = useState(false);

  const add = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [
      ...prev,
      ...Array.from(list).slice(0, 20).map((file) => ({ key: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file), alt: '', status: 'waiting' as const })),
    ]);
  };

  const sendAll = async () => {
    if (files.some((f) => f.status === 'waiting' && !f.alt.trim())) {
      toast.error('Escreva o texto alternativo de todas as imagens.');
      return;
    }
    setBusy(true);
    for (const f of files) {
      if (f.status !== 'waiting' && f.status !== 'error') continue;
      setFiles((prev) => prev.map((p) => (p.key === f.key ? { ...p, status: 'sending' } : p)));
      try {
        const asset = await uploadImage({ file: f.file, altText: f.alt });
        onUploaded(asset);
        setFiles((prev) => prev.map((p) => (p.key === f.key ? { ...p, status: 'done' } : p)));
      } catch (e) {
        setFiles((prev) => prev.map((p) => (p.key === f.key ? { ...p, status: 'error', error: (e as Error).message } : p)));
      }
    }
    setBusy(false);
  };

  const close = () => {
    if (busy) return;
    setFiles((prev) => prev.filter((f) => {
      if (f.status === 'done') URL.revokeObjectURL(f.preview);
      return f.status !== 'done';
    }));
    onClose();
  };
  const allDone = files.length > 0 && files.every((f) => f.status === 'done');

  return (
    <Modal
      open={open}
      onClose={close}
      title="Enviar imagens"
      size="md"
      footer={
        <>
          <button type="button" className="btn btn-outline btn-sm" onClick={close} disabled={busy}>{allDone ? 'Fechar' : 'Cancelar'}</button>
          {!allDone ? (
            <button type="button" className="btn btn-ink btn-sm" onClick={sendAll} disabled={busy || !files.some((f) => f.status === 'waiting' || f.status === 'error')}>
              <ImagePlus aria-hidden size={16} /> {busy ? 'Enviando…' : 'Enviar'}
            </button>
          ) : null}
        </>
      }
    >
      <label
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-line-strong bg-paper px-6 py-8 text-center text-sm text-muted hover:border-ink hover:text-ink"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          add(e.dataTransfer.files);
        }}
      >
        <Upload aria-hidden size={22} />
        <span>Arraste as imagens para cá ou <span className="font-medium text-ink underline">escolha no computador</span></span>
        <span className="text-xs">JPG, PNG, WebP, AVIF ou GIF. Elas são convertidas para WebP com até 1920 px de largura.</span>
        <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="sr-only" onChange={(e) => add(e.target.files)} />
      </label>
      {files.length ? (
        <ul className="mt-5 space-y-4">
          {files.map((f) => (
            <li key={f.key} className="grid grid-cols-[4rem_1fr] gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.preview} alt="" className="aspect-square w-16 rounded object-cover" />
              <div>
                <label className="block text-sm">
                  <span className="line-clamp-1 text-xs text-muted">{f.file.name}</span>
                  <span className="sr-only">Texto alternativo de {f.file.name}</span>
                  <input
                    className="field mt-1 text-sm"
                    placeholder="Texto alternativo: descreva a imagem"
                    maxLength={300}
                    value={f.alt}
                    disabled={f.status === 'sending' || f.status === 'done'}
                    onChange={(e) => setFiles((prev) => prev.map((p) => (p.key === f.key ? { ...p, alt: e.target.value } : p)))}
                  />
                </label>
                <p className={`mt-1 text-xs ${f.status === 'error' ? 'text-danger' : f.status === 'done' ? 'text-success' : 'text-muted'}`} aria-live="polite">
                  {f.status === 'sending' ? 'Enviando…' : f.status === 'done' ? 'Enviada.' : f.status === 'error' ? f.error : ''}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </Modal>
  );
}

function DetailModal({ item, onClose, onSaved, onDeleted }: { item: MediaAssetRow; onClose: () => void; onSaved: (m: MediaAssetRow) => void; onDeleted: (id: string) => void }) {
  const [form, setForm] = useState({ alt_text: item.alt_text, caption: item.caption ?? '', source: item.source ?? '', license: item.license ?? '' });
  const [usage, setUsage] = useState<MediaUsage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  useEffect(() => {
    let cancelled = false;
    void mediaUsageAction(item.id).then((r) => {
      if (!cancelled) setUsage(r.ok ? r.data : []);
    });
    return () => {
      cancelled = true;
    };
  }, [item.id]);

  const save = () =>
    start(async () => {
      const r = await updateMediaAction(item.id, form);
      if (!r.ok) return setError(r.error);
      toast.success('Imagem atualizada.');
      onSaved({ ...item, alt_text: form.alt_text.trim(), caption: form.caption.trim() || null, source: form.source.trim() || null, license: form.license.trim() || null });
    });
  const remove = () =>
    start(async () => {
      if (!window.confirm('Excluir esta imagem da biblioteca? O arquivo é apagado e não pode ser recuperado.')) return;
      const r = await deleteMediaAction(item.id);
      if (!r.ok) return setError(r.error);
      toast.success('Imagem excluída.');
      onDeleted(item.id);
    });

  const field = (key: keyof typeof form, label: string, max: number, hint?: string) => (
    <label className="block text-sm">
      <span className="font-medium text-ink">{label}</span>
      <input className="field mt-1 text-sm" maxLength={max} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Detalhes da imagem"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-outline btn-sm mr-auto text-danger" onClick={remove} disabled={busy || !!usage?.length}>
            <Trash2 aria-hidden size={15} /> Excluir
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-ink btn-sm" onClick={save} disabled={busy}>Salvar</button>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.public_url} alt={item.alt_text} className="max-h-[60vh] w-full rounded-md bg-lilac object-contain" />
          <p className="mt-2 text-xs text-muted">
            {item.width && item.height ? `${item.width} × ${item.height} px, ` : ''}
            {formatSize(item.file_size)}, enviada em {new Date(item.created_at).toLocaleDateString('pt-BR')}
          </p>
        </div>
        <div className="space-y-4">
          {field('alt_text', 'Texto alternativo', 300, 'Descreve a imagem para quem usa leitor de tela. Obrigatório.')}
          {field('caption', 'Legenda (opcional)', 300)}
          {field('source', 'Fonte ou autor (opcional)', 300)}
          {field('license', 'Licença (opcional)', 200, 'Ex.: foto própria, banco de imagens com licença comercial.')}
          <div className="rounded-md bg-paper p-3 text-sm">
            <p className="font-medium text-ink">Onde é usada</p>
            {usage === null ? (
              <p className="mt-1 text-muted">Verificando…</p>
            ) : usage.length ? (
              <ul className="mt-1 space-y-1">
                {usage.map((u) => (
                  <li key={u.id}>
                    <Link href={u.kind === 'article' ? `/admin/blog/${u.id}` : `/admin/glossario/${u.id}`} className="text-ink underline">{u.title}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-muted">Não está em uso. Pode ser excluída.</p>
            )}
            <p className="mt-2 text-xs text-muted">Mudar o texto alternativo aqui não altera as imagens já inseridas nos textos.</p>
          </div>
          {error ? <p role="alert" className="rounded bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      </div>
    </Modal>
  );
}
