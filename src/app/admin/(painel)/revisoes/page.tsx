import type { Metadata } from 'next';
import Link from 'next/link';
import { REMOVE_MARK, reviewSituation, reviewText } from '@/lib/content/review';
import { stringParam } from '@/lib/site/params';
import { serverDb } from '@/lib/supabase/server';
import { AdminHeader, EmptyState, formatDay } from '../../_components/ui';
import { needsReviewFilter } from '../_content/content-list';
import { StatusBadge } from '../_content/status-badge';

export const instant = false;
export const metadata: Metadata = { title: 'Revisões' };

const VIEWS = [
  { value: '', label: 'Precisam de revisão' },
  { value: 'excluir', label: 'Pode excluir' },
  { value: 'proximas', label: 'Próximos 60 dias' },
  { value: 'sem-data', label: 'Publicados sem data de revisão' },
] as const;

type Item = {
  id: string;
  label: string;
  href: string;
  kind: 'Artigo' | 'Termo';
  status: 'draft' | 'published' | 'archived';
  pending: boolean;
  due: string | null;
  reviewed: string | null;
  notes: string | null;
};

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const view = stringParam((await searchParams).ver, 20);
  const db = await serverDb();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const horizon = new Date(now.getTime() + 60 * 86_400_000).toISOString().slice(0, 10);

  const cols = 'id, status, review_pending, next_review_at, last_reviewed_at, review_notes';
  let art = db.from('articles').select(`${cols}, title`).is('deleted_at', null).neq('status', 'archived');
  let term = db.from('glossary_terms').select(`${cols}, term`).is('deleted_at', null).neq('status', 'archived');
  if (view === 'proximas') {
    art = art.gt('next_review_at', today).lte('next_review_at', horizon);
    term = term.gt('next_review_at', today).lte('next_review_at', horizon);
  } else if (view === 'sem-data') {
    art = art.eq('status', 'published').is('next_review_at', null);
    term = term.eq('status', 'published').is('next_review_at', null);
  } else if (view === 'excluir') {
    art = art.eq('review_pending', true).like('review_notes', `${REMOVE_MARK}%`);
    term = term.eq('review_pending', true).like('review_notes', `${REMOVE_MARK}%`);
  } else {
    art = art.or(needsReviewFilter(now.toISOString()));
    term = term.or(needsReviewFilter(now.toISOString()));
  }
  const [a, t] = await Promise.all([art.order('next_review_at', { nullsFirst: false }).limit(200), term.order('next_review_at', { nullsFirst: false }).order('term').limit(300)]);

  const items: Item[] = [
    ...(a.data ?? []).map((r) => ({ id: r.id, label: r.title, href: `/admin/blog/${r.id}`, kind: 'Artigo' as const, status: r.status, pending: r.review_pending, due: r.next_review_at, reviewed: r.last_reviewed_at, notes: r.review_notes })),
    ...(t.data ?? []).map((r) => ({ id: r.id, label: r.term, href: `/admin/glossario/${r.id}`, kind: 'Termo' as const, status: r.status, pending: r.review_pending, due: r.next_review_at, reviewed: r.last_reviewed_at, notes: r.review_notes })),
  ];

  return (
    <>
      <AdminHeader
        title="Revisões"
        description="Conteúdo contábil muda com novas leis e prazos. Aqui ficam os itens marcados para revisão, os que podem ser excluídos e os com a data vencida. Clique em um item para ler a observação completa."
      />
      <nav aria-label="Filtro de revisões" className="mb-6 flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <Link
            key={v.value}
            href={v.value ? `/admin/revisoes?ver=${v.value}` : '/admin/revisoes'}
            aria-current={view === v.value ? 'page' : undefined}
            className="btn btn-outline btn-sm aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {v.label}
          </Link>
        ))}
      </nav>
      {items.length === 0 ? (
        <EmptyState title="Nenhum item nesta lista.">
          {view === 'sem-data' ? 'Todo o conteúdo publicado tem data de próxima revisão.' : 'Quando um conteúdo for marcado para revisão, ele aparece aqui.'}
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-white">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-line bg-paper text-xs text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Conteúdo</th>
                <th scope="col" className="px-4 py-3 font-medium">Situação</th>
                <th scope="col" className="px-4 py-3 font-medium">Última revisão</th>
                <th scope="col" className="px-4 py-3 font-medium">Próxima revisão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((i) => (
                <tr key={i.id} className="align-top hover:bg-paper">
                  <td className="px-4 py-3">
                    <Link href={i.href} className="font-medium text-ink hover:underline">{i.label}</Link>
                    <p className="text-xs text-muted">
                      {i.kind}
                      {{ ok: '', revisar: ', marcado para revisão', excluir: ', pode excluir' }[reviewSituation(i.pending, i.notes)]}
                    </p>
                    {i.notes ? <p className="mt-1 line-clamp-3 max-w-xl whitespace-pre-line text-xs text-text">{reviewText(i.notes)}</p> : null}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDay(i.reviewed) || 'Não informada'}</td>
                  <td className={`whitespace-nowrap px-4 py-3 ${i.due && i.due <= today ? 'font-medium text-danger' : 'text-muted'}`}>
                    {formatDay(i.due) || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
