'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { updateNameAction } from './actions';

export function AccountForms({ name: initialName, email, role }: { name: string; email: string; role: string }) {
  const [name, setName] = useState(initialName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const saveName = () =>
    start(async () => {
      const r = await updateNameAction(name);
      if (!r.ok) {
        setNameError(r.error);
        return;
      }
      setNameError(null);
      toast.success('Nome atualizado.');
    });

  return (
    <section className="max-w-xl rounded-md border border-line bg-white p-5" aria-labelledby="dados">
      <h2 id="dados" className="font-sans text-base font-semibold text-ink">Seus dados</h2>
      <dl className="mt-4 grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
        <dt className="text-muted">E-mail</dt>
        <dd className="text-ink">{email}</dd>
        <dt className="text-muted">Papel</dt>
        <dd className="text-ink">{role === 'admin' ? 'Administrador' : 'Editor'}</dd>
        <dt className="text-muted">Senha</dt>
        <dd className="text-ink">Fixa. Não é trocada pelo painel; se precisar, fale com o responsável técnico do site.</dd>
      </dl>
      <label className="mt-5 block text-sm">
        <span className="font-medium text-ink">Nome</span>
        <input className="field mt-1" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>
      {nameError ? <p role="alert" className="mt-3 rounded bg-danger-bg px-3 py-2 text-sm text-danger">{nameError}</p> : null}
      <div className="mt-4 flex justify-end">
        <button type="button" className="btn btn-ink btn-sm" onClick={saveName} disabled={busy || name.trim() === initialName}>Salvar nome</button>
      </div>
    </section>
  );
}
