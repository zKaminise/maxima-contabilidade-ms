'use client';

import { useActionState } from 'react';
import { signInAction, type AuthFormState } from '../../auth-actions';

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signInAction, {});
  const error = state.error ?? notice;
  return (
    <form action={action} className="mt-8 space-y-5" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-ink">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} className="field mt-1.5" aria-invalid={!!state.error} aria-describedby={error ? 'login-erro' : undefined} />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-ink">Senha</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field mt-1.5" aria-invalid={!!state.error} aria-describedby={error ? 'login-erro' : undefined} />
      </div>
      {error ? (
        <p id="login-erro" role="alert" className="rounded-md bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p>
      ) : null}
      <button type="submit" className="btn btn-ink w-full" disabled={pending}>
        {pending ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
