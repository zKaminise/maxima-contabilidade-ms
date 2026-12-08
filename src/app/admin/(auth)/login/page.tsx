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
      <p className="mt-10 text-sm text-muted">
        Não há cadastro nem recuperação de senha pelo site. Se esqueceu a senha, fale com o responsável técnico do site.
      </p>
    </>
  );
}

/** Destino pós-login. O campo `next` entra no formulário pelo atributo `form`. */
async function LoginParams({ searchParams }: { searchParams: PageProps<'/admin/login'>['searchParams'] }) {
  const sp = await searchParams;
  const next = typeof sp.next === 'string' ? sp.next : undefined;
  return next ? <input type="hidden" name="next" value={next} form={LOGIN_FORM_ID} /> : null;
}
