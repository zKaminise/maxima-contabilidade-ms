'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import type { UsefulLinkRow } from '@/types/database';
import { deleteLinkAction, saveLinkAction } from './actions';

export const SECTIONS = [
  { value: 'links-uteis', label: 'Links úteis' },
  { value: 'certidoes', label: 'Certidões' },
  { value: 'conselhos', label: 'Conselhos regionais (CRCs)' },
] as const;

type Section = UsefulLinkRow['section'];
type Form = { section: Section; group_name: string; title: string; url: string; description: string; uf: string; sort_order: number; active: boolean };
const EMPTY: Form = { section: 'links-uteis', group_name: '', title: '', url: 'https://', description: '', uf: '', sort_order: 0, active: true };

export function LinksManager({ items }: { items: UsefulLinkRow[] }) {
  const router = useRouter();
  const [section, setSection] = useState<Section>('links-uteis');
  const [editing, setEditing] = useState<UsefulLinkRow | 'new' | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const groups = useMemo(() => {
    const map = new Map<string, UsefulLinkRow[]>();
    for (const l of items.filter((i) => i.section === section)) {
      map.set(l.group_name, [...(map.get(l.group_name) ?? []), l]);
    }
    return [...map.entries()];
  }, [items, section]);
  const groupNames = useMemo(() => [...new Set(items.filter((i) => i.section === form.section).map((i) => i.group_name))], [items, form.section]);

  const open = (item: UsefulLinkRow | 'new') => {
    setEditing(item);
    setError(null);
    setForm(
      item === 'new'
        ? { ...EMPTY, section }
        : { section: item.section, group_name: item.group_name, title: item.title, url: item.url, description: item.description ?? '', uf: item.uf ?? '', sort_order: item.sort_order, active: item.active },
    );
  };

  const save = () =>
    start(async () => {
      const r = await saveLinkAction(editing && editing !== 'new' ? editing.id : null, form);
      if (!r.ok) return setError(r.error);
      toast.success('Link salvo.');
      setEditing(null);
      router.refresh();
    });

  const remove = (item: UsefulLinkRow) =>
    start(async () => {
      if (!window.confirm(`Excluir o link “${item.title}”?`)) return;
      const r = await deleteLinkAction(item.id);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success('Link excluído.');
      router.refresh();
    });

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Seção">
          {SECTIONS.map((s) => (
            <button
              key={s.value}
              type="button"
              aria-pressed={section === s.value}
              onClick={() => setSection(s.value)}
              className="btn btn-outline btn-sm aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {s.label} <span className="tabular-nums opacity-70">({items.filter((i) => i.section === s.value).length})</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-ink" onClick={() => open('new')}>
          <Plus aria-hidden size={18} /> Novo link
        </button>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-md border border-dashed border-line-strong bg-white px-6 py-10 text-center text-muted">Nenhum link nesta seção.</p>
      ) : (
        <div className="space-y-6">
          {groups.map(([group, links]) => (
            <section key={group} className="rounded-md border border-line bg-white" aria-label={group}>
              <h2 className="border-b border-line px-4 py-3 font-sans text-sm font-semibold text-ink">{group}</h2>
              <ul className="divide-y divide-line">
                {links.map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className={`font-medium ${l.active ? 'text-ink' : 'text-muted line-through'}`}>
                        {l.uf ? <span className="mr-2 font-mono text-xs text-gold-text">{l.uf}</span> : null}
                        {l.title}
                        {!l.active ? <span className="ml-2 text-xs no-underline">(oculto)</span> : null}
                      </p>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 truncate text-xs text-muted hover:underline">
                        <span className="truncate">{l.url}</span> <ExternalLink aria-hidden size={12} className="shrink-0" />
                        <span className="sr-only">(abre em nova aba)</span>
                      </a>
                    </div>
                    <div className="flex gap-1">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => open(l)}>
                        <Pencil aria-hidden size={14} /> Editar<span className="sr-only"> {l.title}</span>
                      </button>
                      <button type="button" className="btn btn-outline btn-sm text-danger" onClick={() => remove(l)} disabled={busy}>
                        <Trash2 aria-hidden size={14} /><span className="sr-only">Excluir {l.title}</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Novo link' : 'Editar link'}
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(null)}>Cancelar</button>
            <button type="button" className="btn btn-ink btn-sm" onClick={save} disabled={busy}>Salvar</button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium">Seção</span>
            <select className="field mt-1" value={form.section} onChange={(e) => set('section', e.target.value as Section)}>
              {SECTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium">Grupo</span>
            <input className="field mt-1" list="link-groups" maxLength={120} value={form.group_name} onChange={(e) => set('group_name', e.target.value)} />
            <datalist id="link-groups">
              {groupNames.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="font-medium">Nome do link</span>
            <input className="field mt-1" maxLength={200} value={form.title} onChange={(e) => set('title', e.target.value)} />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="font-medium">Endereço</span>
            <input type="url" className="field mt-1 font-mono text-sm" maxLength={2048} value={form.url} onChange={(e) => set('url', e.target.value)} />
            <span className="mt-1 block text-xs text-muted">Prefira endereços com https://. Confira se o link abre antes de salvar.</span>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="font-medium">Descrição (opcional)</span>
            <input className="field mt-1" maxLength={300} value={form.description} onChange={(e) => set('description', e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="font-medium">UF (opcional)</span>
            <input className="field mt-1 w-24 uppercase" maxLength={2} value={form.uf} onChange={(e) => set('uf', e.target.value.toUpperCase())} />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Ordem no grupo</span>
            <input type="number" min={0} max={9999} className="field mt-1 w-28" value={form.sort_order} onChange={(e) => set('sort_order', Number(e.target.value))} />
          </label>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" className="size-4 accent-[var(--ink)]" checked={form.active} onChange={(e) => set('active', e.target.checked)} />
            Mostrar no site
          </label>
        </div>
        {error ? <p role="alert" className="mt-4 rounded bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
      </Modal>
    </>
  );
}
