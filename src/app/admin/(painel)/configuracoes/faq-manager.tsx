'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import type { FaqItemRow } from '@/types/database';
import { deleteFaqAction, saveFaqAction } from './actions';

const CONTEXTS = [
  { value: 'geral', label: 'Geral (aparece em todas as páginas com perguntas)' },
  { value: 'profissionais-da-saude', label: 'Profissionais da saúde' },
  { value: 'contabilidade-rural', label: 'Contabilidade rural' },
  { value: 'terceiro-setor', label: 'Terceiro setor' },
  { value: 'micro-e-pequenas-empresas', label: 'Micro e pequenas empresas' },
] as const;

type Form = { context: string; question: string; answer: string; sort_order: number; active: boolean };
const EMPTY: Form = { context: 'geral', question: '', answer: '', sort_order: 0, active: true };

export function FaqManager({ items }: { items: FaqItemRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<FaqItemRow | 'new' | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const open = (item: FaqItemRow | 'new') => {
    setEditing(item);
    setError(null);
    setForm(item === 'new' ? EMPTY : { context: item.context, question: item.question, answer: item.answer, sort_order: item.sort_order, active: item.active });
  };
  const save = () =>
    start(async () => {
      const r = await saveFaqAction(editing && editing !== 'new' ? editing.id : null, form);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      toast.success('Pergunta salva.');
      setEditing(null);
      router.refresh();
    });
  const remove = (item: FaqItemRow) =>
    start(async () => {
      if (!window.confirm(`Excluir a pergunta “${item.question}”?`)) return;
      const r = await deleteFaqAction(item.id);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success('Pergunta excluída.');
      router.refresh();
    });
  const label = (ctx: string) => CONTEXTS.find((c) => c.value === ctx)?.label.split(' (')[0] ?? ctx;

  return (
    <section className="rounded-md border border-line bg-white p-5" aria-labelledby="faq-title">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="faq-title" className="font-sans text-base font-semibold text-ink">Perguntas frequentes</h2>
          <p className="mt-1 text-sm text-muted">Exibidas na página de perguntas frequentes, na página inicial e nas páginas de especialidade.</p>
        </div>
        <button type="button" className="btn btn-ink btn-sm" onClick={() => open('new')}>
          <Plus aria-hidden size={16} /> Nova pergunta
        </button>
      </div>
      {items.length ? (
        <ul className="divide-y divide-line border-y border-line">
          {items.map((f) => (
            <li key={f.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div className="min-w-0 max-w-2xl">
                <p className={`font-medium ${f.active ? 'text-ink' : 'text-muted line-through'}`}>{f.question}</p>
                <p className="text-xs text-muted">{label(f.context)}{f.active ? '' : ', oculta'}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => open(f)}>
                  <Pencil aria-hidden size={14} /> Editar
                </button>
                <button type="button" className="btn btn-outline btn-sm text-danger" onClick={() => remove(f)} disabled={busy}>
                  <Trash2 aria-hidden size={14} /><span className="sr-only">Excluir pergunta</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Nenhuma pergunta cadastrada.</p>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Nova pergunta' : 'Editar pergunta'}
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(null)}>Cancelar</button>
            <button type="button" className="btn btn-ink btn-sm" onClick={save} disabled={busy}>Salvar</button>
          </>
        }
      >
        <div className="space-y-4">
          <label className="block text-sm">
            <span className="font-medium">Onde aparece</span>
            <select className="field mt-1" value={form.context} onChange={(e) => setForm((f) => ({ ...f, context: e.target.value }))}>
              {CONTEXTS.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium">Pergunta</span>
            <input className="field mt-1" maxLength={240} value={form.question} onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))} />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Resposta</span>
            <textarea className="field mt-1" rows={6} maxLength={2000} value={form.answer} onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))} />
            <span className="mt-1 block text-xs text-muted">Texto simples. Seja direto e evite prometer prazos ou valores.</span>
          </label>
          <div className="flex flex-wrap items-end gap-6">
            <label className="block text-sm">
              <span className="font-medium">Ordem</span>
              <input type="number" min={0} max={999} className="field mt-1 w-28" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))} />
            </label>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-[var(--ink)]" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
              Mostrar no site
            </label>
          </div>
          {error ? <p role="alert" className="rounded bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
        </div>
      </Modal>
    </section>
  );
}
