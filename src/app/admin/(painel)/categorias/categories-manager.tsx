'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import { slugify } from '@/lib/content/text';
import { deleteCategoryAction, saveCategoryAction } from './actions';

export type CategoryItem = { id: string; name: string; slug: string; description: string | null; sort_order: number; articles: number };

const EMPTY = { name: '', slug: '', description: '', sort_order: 0 };

export function CategoriesManager({ items, isAdmin }: { items: CategoryItem[]; isAdmin: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<CategoryItem | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const open = (item: CategoryItem | 'new') => {
    setEditing(item);
    setError(null);
    setForm(item === 'new' ? EMPTY : { name: item.name, slug: item.slug, description: item.description ?? '', sort_order: item.sort_order });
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
  const slugChanged = editing && editing !== 'new' && form.slug !== editing.slug;

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" className="btn btn-ink" onClick={() => open('new')}>
          <Plus aria-hidden size={18} /> Nova categoria
        </button>
      </div>
      <div className="overflow-x-auto rounded-md border border-line bg-white">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Categoria</th>
              <th scope="col" className="px-4 py-3 font-medium">Artigos</th>
              <th scope="col" className="px-4 py-3 font-medium">Ordem</th>
              <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{c.name}</p>
                  <p className="font-mono text-xs text-muted">/blog?categoria={c.slug}</p>
                </td>
                <td className="px-4 py-3 tabular-nums">{c.articles}</td>
                <td className="px-4 py-3 tabular-nums">{c.sort_order}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => open(c)}>
                      <Pencil aria-hidden size={14} /> Editar<span className="sr-only"> {c.name}</span>
                    </button>
                    {isAdmin ? (
                      <button type="button" className="btn btn-outline btn-sm text-danger" onClick={() => remove(c)} disabled={busy}>
                        <Trash2 aria-hidden size={14} /><span className="sr-only">Excluir {c.name}</span>
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
            <input
              className="field mt-1"
              maxLength={80}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: isNew ? slugify(e.target.value, 80) : f.slug }))}
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Endereço (slug)</span>
            <input className="field mt-1 font-mono text-sm" maxLength={80} value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
            {slugChanged ? (
              <span className="mt-1 block text-xs text-gold-text">Links já compartilhados com o endereço antigo deixam de filtrar por esta categoria.</span>
            ) : null}
          </label>
          <label className="block text-sm">
            <span className="font-medium">Descrição (opcional)</span>
            <textarea className="field mt-1" rows={3} maxLength={300} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Ordem de exibição</span>
            <input type="number" min={0} max={999} className="field mt-1 w-28" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))} />
          </label>
          {error ? <p role="alert" className="rounded bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      </Modal>
    </>
  );
}
