import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStaff } from '@/lib/auth/staff';
import { stringParam } from '@/lib/site/params';
import { serverDb } from '@/lib/supabase/server';
import { AdminHeader, Card, EmptyState } from '../../_components/ui';

export const instant = false;
export const metadata: Metadata = { title: 'Acessos' };

const PERIODS = [7, 30, 90, 365];
const ORIGINS: Record<string, string> = {
  direto: 'Direto (digitou o endereço ou salvou o link)',
  google: 'Google',
  instagram: 'Instagram',
  facebook: 'Facebook',
  bing: 'Bing',
  whatsapp: 'WhatsApp',
  ia: 'ChatGPT e outras IAs',
  outros: 'Outros sites',
};

type Summary = {
  totals: Partial<Record<'visita' | 'pagina' | 'whatsapp' | 'telefone', number>>;
  days: { day: string; visita: number; whatsapp: number }[];
  top: { kind: string; detail: string; total: number }[];
};

const number = (n: number) => n.toLocaleString('pt-BR');
const pageName = (path: string) => (path === '/' ? 'Página inicial' : path);

export default async function VisitsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireStaff();
  const asked = Number(stringParam((await searchParams).dias, 3));
  const days = PERIODS.includes(asked) ? asked : 30;
  const db = await serverDb();
  const { data, error } = await db.rpc('site_visits_summary', { p_days: days });
  const summary = data as Summary | null;

  if (error || !summary) {
    return (
      <>
        <AdminHeader title="Acessos" description="Visitas ao site e cliques no WhatsApp." />
        <EmptyState title="O contador ainda não foi ligado.">
          Falta a equipe técnica atualizar o banco de dados (docs/database.md, “Contador de acessos”). O resto do painel funciona normalmente.
        </EmptyState>
      </>
    );
  }

  const visits = summary.totals.visita ?? 0;
  const whatsapp = summary.totals.whatsapp ?? 0;
  const stats = [
    { label: 'Visitas', value: number(visits), hint: 'cada pessoa que abriu o site, uma vez por aba' },
    { label: 'Páginas abertas', value: number(summary.totals.pagina ?? 0), hint: 'uma visita pode abrir várias' },
    { label: 'Cliques no WhatsApp', value: number(whatsapp), hint: visits ? `${((whatsapp / visits) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} a cada 100 visitas` : 'ainda sem visitas' },
    { label: 'Cliques no telefone', value: number(summary.totals.telefone ?? 0), hint: 'botões de ligar' },
  ];
  const lists = [
    { kind: 'visita', title: 'De onde vieram', name: (d: string) => ORIGINS[d] ?? d },
    { kind: 'whatsapp', title: 'Onde clicaram no WhatsApp', name: pageName },
    { kind: 'pagina', title: 'Páginas mais abertas', name: pageName },
  ];
  const recent = summary.days.slice(-31).reverse();

  return (
    <>
      <AdminHeader title="Acessos" description="Visitas ao site e cliques no WhatsApp. O clique mostra que a pessoa abriu a conversa, não que ela enviou a mensagem." />
      <nav aria-label="Período" className="mb-6 flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <Link
            key={p}
            href={`/admin/acessos?dias=${p}`}
            aria-current={p === days ? 'page' : undefined}
            className="btn btn-outline btn-sm aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {p === 365 ? 'Último ano' : `Últimos ${p} dias`}
          </Link>
        ))}
      </nav>

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col rounded-md border border-line bg-white p-5">
            <dt className="text-sm font-medium text-ink">{s.label}</dt>
            <dd className="order-first font-serif text-4xl leading-none text-ink tabular-nums">{s.value}</dd>
            <dd className="text-xs text-muted">{s.hint}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        {lists.map(({ kind, title, name }) => {
          const rows = summary.top.filter((t) => t.kind === kind);
          const max = Math.max(1, ...rows.map((r) => r.total));
          return (
            <Card key={kind} title={title}>
              {rows.length ? (
                <ol className="space-y-3">
                  {rows.map((r) => (
                    <li key={r.detail} className="text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="min-w-0 break-words text-ink">{name(r.detail)}</span>
                        <span className="tabular-nums text-ink">{number(r.total)}</span>
                      </div>
                      <div aria-hidden className="mt-1 h-1.5 rounded-sm bg-lilac">
                        <div className="h-full rounded-sm bg-ink" style={{ width: `${(r.total / max) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted">Nada neste período.</p>
              )}
            </Card>
          );
        })}
        <Card title="Dia a dia">
          {recent.length ? (
            <div className="max-h-96 overflow-y-auto" tabIndex={0} role="region" aria-label="Acessos por dia">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr>
                    <th scope="col" className="py-2 font-medium">Dia</th>
                    <th scope="col" className="py-2 text-right font-medium">Visitas</th>
                    <th scope="col" className="py-2 text-right font-medium">WhatsApp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tabular-nums">
                  {recent.map((d) => (
                    <tr key={d.day}>
                      <td className="py-2">{d.day.split('-').reverse().join('/')}</td>
                      <td className="py-2 text-right">{number(d.visita)}</td>
                      <td className="py-2 text-right">{number(d.whatsapp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted">Nada neste período.</p>
          )}
        </Card>
      </div>
    </>
  );
}
