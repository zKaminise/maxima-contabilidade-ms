'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { updateNameAction, updatePasswordAction } from './actions';

export function AccountForms({ name: initialName, email, role, mustSetPassword }: { name: string; email: string; role: string; mustSetPassword: boolean }) {
  const [name, setName] = useState(initialName);
  const [pw, setPw] = useState({ password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);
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
  const savePassword = () =>
    start(async () => {
      const r = await updatePasswordAction(pw);
      if (!r.ok) {
        setPwError(r.error);
        return;
      }
      setPwError(null);
      setPw({ password: '', confirm: '' });
      toast.success('Senha alterada.');
    });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-md border border-line bg-white p-5" aria-labelledby="dados">
        <h2 id="dados" className="font-sans text-base font-semibold text-ink">Seus dados</h2>
        <dl className="mt-4 grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
          <dt className="text-muted">E-mail</dt>
          <dd className="text-ink">{email}</dd>
          <dt className="text-muted">Papel</dt>
          <dd className="text-ink">{role === 'admin' ? 'Administrador' : 'Editor'}</dd>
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

      <section className={`rounded-md border bg-white p-5 ${mustSetPassword ? 'border-gold' : 'border-line'}`} aria-labelledby="senha">
        <h2 id="senha" className="font-sans text-base font-semibold text-ink">{mustSetPassword ? 'Crie sua nova senha' : 'Trocar senha'}</h2>
        {mustSetPassword ? (
          <p className="mt-1 text-sm text-ink">Você entrou por um link de convite ou de recuperação. Defina agora a senha que vai usar nos próximos acessos.</p>
        ) : (
          <p className="mt-1 text-sm text-muted">Use pelo menos 12 caracteres, com letras e números. Evite senhas usadas em outros sites.</p>
        )}
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            savePassword();
          }}
        >
          <input type="email" autoComplete="username" value={email} readOnly hidden />
          <label className="block text-sm">
            <span className="font-medium text-ink">Nova senha</span>
            <span className="relative mt-1 block">
              <input type={show ? 'text' : 'password'} className="field pr-11" autoComplete="new-password" minLength={12} maxLength={128} value={pw.password} onChange={(e) => setPw((p) => ({ ...p, password: e.target.value }))} />
              <button type="button" className="absolute right-1 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded text-muted hover:text-ink" onClick={() => setShow((s) => !s)} aria-pressed={show}>
                {show ? <EyeOff aria-hidden size={18} /> : <Eye aria-hidden size={18} />}
                <span className="sr-only">{show ? 'Ocultar senha' : 'Mostrar senha'}</span>
              </button>
            </span>
          </label>
          <label className="block text-sm">
            <span className="font-medium text-ink">Repita a nova senha</span>
            <input type={show ? 'text' : 'password'} className="field mt-1" autoComplete="new-password" maxLength={128} value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} />
          </label>
          {pwError ? <p role="alert" className="rounded bg-danger-bg px-3 py-2 text-sm text-danger">{pwError}</p> : null}
          <div className="flex justify-end">
            <button type="submit" className="btn btn-ink btn-sm" disabled={busy || !pw.password || !pw.confirm}>Salvar nova senha</button>
          </div>
        </form>
      </section>
    </div>
  );
}
