'use client';

import { useActionState } from 'react';
import { requestPasswordResetAction, type AuthFormState } from '../../auth-actions';

export function ResetForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(requestPasswordResetAction, {});
  if (state.message) {
    return <p role="status" className="mt-8 rounded-md bg-success-bg px-4 py-3 text-success">{state.message}</p>;
  }
  return (
    <form action={action} className="mt-8 space-y-5" noValidate>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-ink">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field mt-1.5" aria-invalid={!!state.error} />
      </div>
      {state.error ? <p role="alert" className="rounded-md bg-danger-bg px-3 py-2 text-sm text-danger">{state.error}</p> : null}
      <button type="submit" className="btn btn-ink w-full" disabled={pending}>
        {pending ? 'Enviando…' : 'Enviar link'}
      </button>
    </form>
  );
}
