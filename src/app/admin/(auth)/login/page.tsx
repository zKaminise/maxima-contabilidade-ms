import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm } from './login-form';

export const metadata = { title: 'Entrar' };

export default function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  return (
    <>
      <h1 className="text-3xl">Entrar no painel</h1>
      <p className="mt-2 text-muted">Acesso restrito à equipe da Máxima.</p>
      <Suspense fallback={<LoginForm />}>
        <LoginWithParams searchParams={searchParams} />
      </Suspense>
      <p className="mt-6 text-sm">
        <Link href="/admin/recuperar-senha" className="link-double text-ink">Esqueci minha senha</Link>
      </p>
      <p className="mt-10 text-sm text-muted">
        Não há cadastro público. Se você faz parte da equipe e ainda não tem acesso, peça a um administrador.
      </p>
    </>
  );
}

async function LoginWithParams({ searchParams }: { searchParams: PageProps<'/admin/login'>['searchParams'] }) {
  const sp = await searchParams;
  const next = typeof sp.next === 'string' ? sp.next : undefined;
  const linkError = sp.erro === 'link';
  return <LoginForm next={next} notice={linkError ? 'O link expirou ou já foi usado. Peça um novo em “Esqueci minha senha”.' : undefined} />;
}
