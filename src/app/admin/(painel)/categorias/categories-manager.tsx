'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ChevronDown, ChevronUp, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import { deleteCategoryAction, reorderCategoriesAction, saveCategoryAction } from './actions';

export type CategoryItem = { id: string; name: string; description: string | null; articles: number };

const EMPTY = { name: '', description: '' };
const SAVE_DELAY_MS = 700;

type OrderState = 'idle' | 'saving' | 'saved' | 'error';

export function CategoriesManager({ items, isAdmin }: { items: CategoryItem[]; isAdmin: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<CategoryItem | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  // Ordem na tela (muda na hora ao arrastar) e gravação logo depois -----------------------
  const [order, setOrder] = useState(() => items.map((i) => i.id));
  const [lastItems, setLastItems] = useState(items);
  if (items !== lastItems) {
    setLastItems(items);
    setOrder(items.map((i) => i.id));
  }
  const [dragId, setDragId] = useState<string | null>(null);
  const [orderState, setOrderState] = useState<OrderState>('idle');
  const [announce, setAnnounce] = useState('');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orderRef = useRef(order);
  useEffect(() => {
    orderRef.current = order;
  }, [order]);
  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
  }, []);

  const byId = new Map(items.map((i) => [i.id, i]));
  const list = order.map((id) => byId.get(id)).filter((i): i is CategoryItem => !!i);

  const scheduleSave = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setOrderState('saving');
    saveTimer.current = setTimeout(async () => {
      const r = await reorderCategoriesAction(orderRef.current);
      if (!r.ok) {
        setOrderState('error');
        toast.error(r.error);
        setOrder(items.map((i) => i.id));
        return;
      }
      setOrderState('saved');
      router.refresh();
    }, SAVE_DELAY_MS);
  };

  const move = (id: string, to: number) => {
    setOrder((prev) => {
      const from = prev.indexOf(id);
      if (from < 0 || to < 0 || to >= prev.length || from === to) return prev;
      const next = [...prev];
      next.splice(from, 1);
      next.splice(to, 0, id);
      return next;
    });
  };

  const moveByButton = (item: CategoryItem, delta: -1 | 1) => {
    const to = order.indexOf(item.id) + delta;
    if (to < 0 || to >= order.length) return;
    move(item.id, to);
    setAnnounce(`${item.name} agora está na posição ${to + 1} de ${order.length}.`);
    scheduleSave();
  };

  // Criar, editar e excluir -------------------------------------------------------------------
  const open = (item: CategoryItem | 'new') => {
    setEditing(item);
    setError(null);
    setForm(item === 'new' ? EMPTY : { name: item.name, description: item.description ?? '' });
  };

  const save = () =>
    start(async () => {
      const r = await saveCategoryAction(editing === 'new' || !editing ? null : editing.id, form);
      if (!r.ok) return setError(r.error);
      toast.success('Categoria salva.');
      setEditing(null);
      router.refresh();
    });

  const remove = (item: CategoryItem) =>
    start(async () => {
      const msg = item.articles
        ? `Excluir “${item.name}”? ${item.articles} artigo(s) vão ficar sem categoria.`
        : `Excluir “${item.name}”?`;
      if (!window.confirm(msg)) return;
      const r = await deleteCategoryAction(item.id);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success('Categoria excluída.');
      router.refresh();
    });

  const isNew = editing === 'new';
  const iconBtn = 'inline-flex size-11 items-center justify-center rounded text-muted hover:bg-lilac hover:text-ink disabled:pointer-events-none disabled:opacity-30';

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          A ordem aqui é a ordem dos filtros no blog. Arraste pelo <GripVertical aria-hidden size={14} className="inline align-[-2px]" /> ou use as setas.
        </p>
        <button type="button" className="btn btn-ink" onClick={() => open('new')}>
          <Plus aria-hidden size={18} /> Nova categoria
        </button>
      </div>

      {list.length ? (
        <ul className="divide-y divide-line rounded-md border border-line bg-white" aria-label="Categorias, na ordem em que aparecem no blog">
          {list.map((c, index) => (
            <li
              key={c.id}
              draggable
              onDragStart={(e) => {
                setDragId(c.id);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', c.id);
              }}
              onDragOver={(e) => {
                if (!dragId) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragId !== c.id) move(dragId, index);
              }}
              onDrop={(e) => e.preventDefault()}
              onDragEnd={() => {
                const changed = dragId !== null && items.map((i) => i.id).join() !== orderRef.current.join();
                setDragId(null);
                if (changed) scheduleSave();
              }}
              className={`flex items-center gap-2 px-2 py-2 sm:gap-3 sm:px-3 ${dragId === c.id ? 'bg-lilac opacity-60' : ''}`}
            >
              <span className="flex size-11 shrink-0 cursor-grab items-center justify-center text-muted active:cursor-grabbing" title="Arraste para mudar a ordem" aria-hidden>
                <GripVertical size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">{c.name}</p>
                {c.description ? <p className="truncate text-xs text-muted">{c.description}</p> : null}
              </div>
              <span className="hidden shrink-0 text-sm tabular-nums text-muted sm:inline">
                {c.articles} {c.articles === 1 ? 'artigo' : 'artigos'}
              </span>
              <div className="flex shrink-0 items-center">
                <button type="button" className={iconBtn} onClick={() => moveByButton(c, -1)} disabled={index === 0}>
                  <ChevronUp aria-hidden size={18} /><span className="sr-only">Mover {c.name} para cima</span>
                </button>
                <button type="button" className={iconBtn} onClick={() => moveByButton(c, 1)} disabled={index === list.length - 1}>
                  <ChevronDown aria-hidden size={18} /><span className="sr-only">Mover {c.name} para baixo</span>
                </button>
                <button type="button" className="btn btn-outline btn-sm ml-1" onClick={() => open(c)}>
                  <Pencil aria-hidden size={14} /> Editar<span className="sr-only"> {c.name}</span>
                </button>
                {isAdmin ? (
                  <button type="button" className="btn btn-outline btn-sm ml-1 text-danger" onClick={() => remove(c)} disabled={busy}>
                    <Trash2 aria-hidden size={14} /><span className="sr-only">Excluir {c.name}</span>
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md border border-dashed border-line-strong bg-white px-4 py-8 text-center text-sm text-muted">
          Nenhuma categoria ainda. Crie a primeira em <strong>Nova categoria</strong>.
        </p>
      )}

      <p className="mt-2 min-h-5 text-xs text-muted" aria-live="polite">
        {orderState === 'saving' ? 'Salvando a nova ordem…' : orderState === 'saved' ? 'Ordem salva.' : orderState === 'error' ? 'A ordem não foi salva.' : ''}
        <span className="sr-only">{announce}</span>
      </p>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={isNew ? 'Nova categoria' : 'Editar categoria'}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(null)}>Cancelar</button>
            <button type="button" className="btn btn-ink btn-sm" onClick={save} disabled={busy}>Salvar</button>
          </>
        }
      >
        <div className="space-y-4">
          <label className="block text-sm">
            <span className="font-medium">Nome</span>
            <input className="field mt-1" maxLength={80} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Descrição (opcional)</span>
            <textarea className="field mt-1" rows={3} maxLength={300} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </label>
          {error ? <p role="alert" className="rounded bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      </Modal>
    </>
  );
}
