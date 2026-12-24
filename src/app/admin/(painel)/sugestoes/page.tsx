import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, TriangleAlert } from 'lucide-react';
import { RichText } from '@/components/content/rich-text';
import { requireStaff } from '@/lib/auth/staff';
import { EMPTY_DOC, isDoc } from '@/lib/content/types';
import { robotSecret } from '@/lib/robot/secret';
import { publicDb } from '@/lib/supabase/public';
import { serverDb } from '@/lib/supabase/server';
import { AdminHeader, Card, EmptyState, formatDateTime, formatDay } from '../../_components/ui';
import { RobotForm, RunNowButton } from './robot-form';
import { SuggestionButtons } from './suggestion-buttons';

export const instant = false;
/** "Buscar notícias agora" escreve os artigos na hora: precisa do tempo máximo da Vercel. */
export const maxDuration = 300;
export const metadata: Metadata = { title: 'Sugestões' };

const HEADER = {
  title: 'Sugestões para o blog',
  description: 'O robô lê notícias oficiais sobre impostos, trabalho e empresas, escreve o artigo e deixa aqui para você decidir.',
};

export default async function SuggestionsPage() {
  const staff = await requireStaff();
  const db = await serverDb();
  const secret = robotSecret();

  const [rules, pending, published, lastRun, connection] = await Promise.all([
    db.from('blog_robot_settings').select('enabled, auto_publish, daily_limit').maybeSingle(),
    db
      .from('blog_suggestions')
      .select('id, source_url, source_title, source_name, source_published_at, note, article:articles!inner(id, title, excerpt, content_json, reading_minutes, category:categories(name))')
      .eq('article.status', 'draft')
      .is('article.deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(60),
    db
      .from('blog_suggestions')
      .select('id, article:articles!inner(id, title, slug, published_at)')
      .eq('article.status', 'published')
      .is('article.deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(8),
    db.from('blog_robot_runs').select('started_at, finished_at, message, failed').order('started_at', { ascending: false }).limit(1).maybeSingle(),
    secret ? publicDb().rpc('blog_robot_connected', { p_secret: secret }) : Promise.resolve({ data: false }),
  ]);

  if (rules.error || !rules.data) {
    return (
      <>
        <AdminHeader {...HEADER} />
        <EmptyState title="As sugestões ainda não foram ligadas.">
          Falta a equipe técnica atualizar o banco de dados (docs/database.md, “Sugestões do blog”). O resto do painel funciona normalmente.
        </EmptyState>
      </>
    );
  }

  const connected = connection.data === true;
  const list = pending.data ?? [];
  const done = published.data ?? [];
  const run = lastRun.data;

  return (
    <>
      <AdminHeader {...HEADER} actions={<RunNowButton disabled={!connected} />} />

      {!secret ? (
        <Notice title="Falta a chave da IA">
          O robô só escreve depois que a equipe técnica colocar a chave da Claude na Vercel (docs/deployment.md, “Chave da IA”). Você já pode deixar as regras prontas.
        </Notice>
      ) : !connected ? (
        <Notice title="Falta ligar o robô">Confira as regras e clique em “Salvar regras”. Isso só precisa ser feito uma vez.</Notice>
      ) : null}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <section aria-labelledby="esperando">
          <h2 id="esperando" className="mb-4 font-sans text-lg font-semibold text-ink">
            {list.length ? `Esperando a sua decisão (${list.length})` : 'Esperando a sua decisão'}
          </h2>
          {list.length ? (
            <ul className="space-y-4">
              {list.map((s) => (
                <li key={s.id} className="rounded-md border border-line bg-white p-5">
                  <p className="text-xs text-muted">
                    {s.article.category?.name ?? 'Sem categoria'}, leitura de {s.article.reading_minutes} min
                  </p>
                  <h3 className="mt-1 font-sans text-lg font-semibold leading-snug text-ink">{s.article.title}</h3>
                  <p className="mt-2 max-w-[70ch] text-sm text-text">{s.article.excerpt}</p>
                  <p className="mt-3 text-sm text-muted">
                    Notícia original:{' '}
                    <a href={s.source_url} target="_blank" rel="noopener noreferrer" className="text-ink underline">
                      {s.source_name}
                      {s.source_published_at ? `, ${formatDay(s.source_published_at)}` : ''} <ExternalLink aria-hidden size={13} className="inline align-[-0.1em]" />
                      <span className="sr-only">: {s.source_title} (abre em outra aba)</span>
                    </a>
                  </p>
                  {s.note ? (
                    <p className="mt-3 flex gap-2 rounded bg-warning-bg px-3 py-2 text-sm text-ink">
                      <TriangleAlert aria-hidden size={16} className="mt-0.5 shrink-0 text-gold-text" /> <span className="min-w-0 break-words">{s.note}</span>
                    </p>
                  ) : null}
                  <details className="mt-3 border-t border-line">
                    <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-ink underline">
                      Ler o artigo <span className="sr-only">{s.article.title}</span>
                    </summary>
                    <RichText doc={isDoc(s.article.content_json) ? s.article.content_json : EMPTY_DOC} idPrefix={s.article.id} className="max-w-[70ch] pb-4 pt-1" />
                  </details>
                  <div className="border-t border-line pt-4">
                    <SuggestionButtons id={s.article.id} title={s.article.title} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Nenhuma sugestão esperando.">
              {!connected
                ? 'Assim que o robô for ligado, os artigos aparecem aqui.'
                : rules.data.enabled
                  ? 'Clique em “Buscar notícias agora” ou espere a próxima busca do dia.'
                  : 'Clique em “Buscar notícias agora” para o robô procurar novidades.'}
            </EmptyState>
          )}
        </section>

        <div className="space-y-6">
          <RobotForm initial={rules.data} canEdit={staff.role === 'admin'} mustSave={!!secret && !connected} />
          {run ? (
            <Card title="Última busca">
              <p className="text-sm text-muted">{formatDateTime(run.started_at)}</p>
              <p className={`mt-1 text-sm ${run.failed ? 'text-danger' : 'text-ink'}`}>{run.message ?? (run.finished_at ? 'Concluída.' : 'Em andamento…')}</p>
            </Card>
          ) : null}
          {done.length ? (
            <Card title="Já publicados">
              <ul className="divide-y divide-line">
                {done.map((s) => (
                  <li key={s.id} className="py-2">
                    <Link href={`/admin/blog/${s.article.id}`} className="text-sm font-medium text-ink hover:underline">{s.article.title}</Link>
                    <p className="text-xs text-muted">{formatDateTime(s.article.published_at)}</p>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="status" className="mb-8 rounded-md border border-gold bg-warning-bg px-5 py-4 text-sm text-ink">
      <p className="font-semibold">{title}</p>
      <p className="mt-1">{children}</p>
    </div>
  );
}
