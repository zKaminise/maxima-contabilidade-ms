import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/staff';
import { serverDb } from '@/lib/supabase/server';
import { AdminHeader, Card } from '../../_components/ui';
import { UsersTable } from './users-table';

export const instant = false;
export const metadata: Metadata = { title: 'Usuários' };

export default async function UsersPage() {
  const me = await requireAdmin();
  const db = await serverDb();
  const { data, error } = await db.rpc('admin_list_users');
  return (
    <>
      <AdminHeader title="Usuários" description="Quem pode entrar no painel e o que cada pessoa pode fazer." />
      {error ? <p role="alert" className="mb-6 rounded bg-danger-bg px-4 py-3 text-sm text-danger">Não foi possível carregar a lista de usuários.</p> : null}
      <UsersTable users={data ?? []} meId={me.id} />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Papéis">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-medium text-ink">Editor</dt>
              <dd className="text-muted">Cria, edita, publica e arquiva artigos e termos; gerencia mídia, categorias, links e perguntas frequentes.</dd>
            </div>
            <div>
              <dt className="font-medium text-ink">Administrador</dt>
              <dd className="text-muted">Tudo o que o editor faz, mais excluir conteúdo, alterar as configurações do site e gerenciar usuários.</dd>
            </div>
            <div>
              <dt className="font-medium text-ink">Sem acesso / bloqueado</dt>
              <dd className="text-muted">A pessoa até consegue entrar com e-mail e senha, mas o painel mostra “acesso negado”.</dd>
            </div>
          </dl>
        </Card>
        <Card title="Como adicionar uma pessoa">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-text">
            <li>No painel do Supabase do projeto, abra <strong>Authentication › Users</strong> e clique em <strong>Invite user</strong>.</li>
            <li>Informe o e-mail da pessoa (uma caixa de e-mail real, que ela usa) e envie o convite.</li>
            <li>Volte a esta tela e recarregue: a pessoa já aparece com “Sem acesso”. Escolha o papel <strong>Editor</strong> ou <strong>Administrador</strong>.</li>
            <li>Só agora peça para ela abrir o e-mail do convite e criar a senha. Se ela abrir antes de ter um papel, o link é gasto: depois de liberar, ela usa “Esqueci minha senha” na tela de login.</li>
          </ol>
          <p className="mt-3 text-xs text-muted">
            Não existe cadastro público no site. Por segurança, o painel não cria contas nem guarda chaves de administração do banco.
          </p>
        </Card>
      </div>
    </>
  );
}
