import Link from 'next/link';
import { ResetForm } from './reset-form';

export const metadata = { title: 'Recuperar senha' };

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="text-3xl">Recuperar senha</h1>
      <p className="mt-2 text-muted">Informe o e-mail que você usa no painel. Enviaremos um link para criar uma nova senha.</p>
      <ResetForm />
      <p className="mt-6 text-sm">
        <Link href="/admin/login" className="link-double text-ink">Voltar para o login</Link>
      </p>
    </>
  );
}
