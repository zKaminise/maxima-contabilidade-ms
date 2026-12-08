import type { Metadata } from 'next';
import { OpenSessionFromLink } from './open-session';

export const metadata: Metadata = { title: 'Entrando no painel', robots: { index: false, follow: false } };

/** Destino do link padrão de convite e recuperação do Supabase (dados de acesso depois do "#"). */
export default function AuthCallbackPage() {
  return (
    <main className="grid flex-1 place-items-center px-6 py-16">
      <div className="max-w-sm text-center">
        <h1 className="text-3xl">Entrando no painel</h1>
        <p role="status" className="mt-3 text-muted">
          Conferindo o seu link de acesso. Isso leva só um instante.
        </p>
      </div>
      <OpenSessionFromLink />
    </main>
  );
}
