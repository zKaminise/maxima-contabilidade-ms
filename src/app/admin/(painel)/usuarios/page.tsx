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
      <AdminHeader title="Usuários" description="Quem pode entrar no painel e o que cada conta pode fazer." />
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
        <Card title="Acessos ao painel">
          <ul className="list-disc space-y-2 pl-5 text-sm text-text">
            <li>O painel aceita no máximo <strong>2 contas</strong>. O banco recusa uma terceira.</li>
            <li>As contas são criadas pelo responsável técnico no Supabase, já com a senha definida. Não há cadastro, convite nem recuperação de senha pelo site.</li>
            <li>Uma conta nova aparece aqui como “Sem acesso”. Escolha o papel para liberar a entrada.</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
