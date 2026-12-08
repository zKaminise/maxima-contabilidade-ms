import Link from 'next/link';
import { Suspense } from 'react';
import { LOGIN_FORM_ID, LoginForm } from './login-form';

export const metadata = { title: 'Entrar' };

export default function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  return (
    <>
      <h1 className="text-3xl">Entrar no painel</h1>
      <p className="mt-2 text-muted">Acesso restrito à equipe da Máxima.</p>
      <Suspense fallback={null}>
        <LoginParams searchParams={searchParams} />
      </Suspense>
      <LoginForm />
      <p className="mt-6 text-sm">
        <Link href="/admin/recuperar-senha" className="link-double text-ink">Esqueci minha senha</Link>
      </p>
      <p className="mt-10 text-sm text-muted">
        Não há cadastro público. Se você faz parte da equipe e ainda não tem acesso, peça a um administrador.
      </p>
    </>
  );
}

/** Aviso de link expirado e destino pós-login. O campo `next` entra no formulário pelo atributo `form`. */
async function LoginParams({ searchParams }: { searchParams: PageProps<'/admin/login'>['searchParams'] }) {
  const sp = await searchParams;
  const next = typeof sp.next === 'string' ? sp.next : undefined;
  const linkError = sp.erro === 'link';
  return (
    <>
      {next ? <input type="hidden" name="next" value={next} form={LOGIN_FORM_ID} /> : null}
      {linkError ? (
        <p role="alert" className="mt-6 rounded-md bg-danger-bg px-3 py-2 text-sm text-danger">
          O link expirou, já foi usado ou foi aberto em outro navegador. Peça um novo em “Esqueci minha senha” e abra o
          e-mail neste mesmo navegador.
        </p>
      ) : null}
    </>
  );
}
