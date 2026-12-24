'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useTransition, type ReactNode } from 'react';

const TYPING_MS = 400;

/** Escreve os valores nos campos do formulário, sem tocar no que está em uso. */
function fill(form: HTMLFormElement | null, values: Record<string, string>) {
  for (const [name, value] of Object.entries(values)) {
    const field = form?.elements.namedItem(name);
    if ((field instanceof HTMLInputElement || field instanceof HTMLSelectElement) && field !== document.activeElement) field.value = value;
  }
}

/** Filtros da lista: escolher uma opção já filtra; a busca filtra quando a pessoa para de digitar ou aperta Enter. */
export function FilterForm({ action, values, children }: { action: string; values: Record<string, string>; children: ReactNode }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [busy, start] = useTransition();
  const active = Object.values(values).some(Boolean);

  // Ao voltar uma página (ou limpar), os campos acompanham o endereço. O campo em uso não é tocado.
  const key = JSON.stringify(values);
  useEffect(() => {
    fill(form.current, JSON.parse(key) as Record<string, string>);
  }, [key]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const apply = () => {
    window.clearTimeout(timer.current);
    if (!form.current) return;
    const query = new URLSearchParams();
    for (const [name, value] of new FormData(form.current)) {
      if (typeof value === 'string' && value.trim()) query.set(name, value.trim());
    }
    const search = query.toString();
    start(() => router.replace(search ? `${action}?${search}` : action, { scroll: false }));
  };

  const clear = () => {
    window.clearTimeout(timer.current);
    fill(form.current, Object.fromEntries(Object.keys(values).map((name) => [name, ''])));
    start(() => router.replace(action, { scroll: false }));
  };

  return (
    <form
      ref={form}
      method="get"
      action={action}
      role="search"
      aria-busy={busy}
      className="flex flex-wrap items-end gap-3 rounded-md border border-line bg-white p-4"
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      onChange={(e) => {
        if ((e.target as Element) instanceof HTMLSelectElement) apply();
        else {
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(apply, TYPING_MS);
        }
      }}
    >
      {children}
      {active ? (
        <button type="button" onClick={clear} className="inline-flex min-h-11 items-center text-sm text-muted underline hover:text-ink">Limpar filtros</button>
      ) : null}
      <span role="status" className="inline-flex min-h-11 items-center text-sm text-muted">{busy ? 'Filtrando…' : ''}</span>
    </form>
  );
}
