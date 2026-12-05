import Link from 'next/link';

export default function Forbidden() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6">
      <h1 className="text-3xl">Acesso não permitido</h1>
      <p className="mt-3 text-muted">
        Sua conta não tem permissão para esta área. Se você precisa de acesso, fale com um administrador do painel.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/admin" className="btn btn-ink">Voltar ao painel</Link>
        <Link href="/" className="btn btn-outline">Ir para o site</Link>
      </div>
    </main>
  );
}
