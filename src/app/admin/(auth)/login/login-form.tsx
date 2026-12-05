'use client';

import { useActionState } from 'react';
import { signInAction, type AuthFormState } from '../../auth-actions';

export const LOGIN_FORM_ID = 'login-form';

/**
 * O formulário é renderizado uma única vez, já no HTML estático. Os parâmetros da URL
 * (`next` e o aviso de link expirado) ficam em `LoginParams`, fora daqui: trocar o
 * formulário depois do streaming apagaria o que a pessoa já digitou.
 */
export function LoginForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signInAction, {});
  const error = state.error;
  return (
    <form id={LOGIN_FORM_ID} action={action} className="mt-8 space-y-5" noValidate>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-ink">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} className="field mt-1.5" aria-invalid={!!error} aria-describedby={error ? 'login-erro' : undefined} />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-ink">Senha</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field mt-1.5" aria-invalid={!!error} aria-describedby={error ? 'login-erro' : undefined} />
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
