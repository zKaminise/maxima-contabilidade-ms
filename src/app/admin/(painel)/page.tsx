import type { Metadata } from 'next';
import Link from 'next/link';
import { BookA, CalendarClock, Newspaper } from 'lucide-react';
import { requireStaff } from '@/lib/auth/staff';
import { outdatedReason } from '@/lib/content/review';
import { serverDb } from '@/lib/supabase/server';
import { AdminHeader, Card, formatDateTime, formatDay } from '../_components/ui';
import { NewContentButton } from './_content/new-content-form';
import { StatusBadge } from './_content/status-badge';

export const instant = false;
export const metadata: Metadata = { title: 'Visão geral' };

export default async function DashboardPage() {
  const staff = await requireStaff();
  const db = await serverDb();
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  const count = (table: 'articles' | 'glossary_terms', status?: 'draft' | 'published') => {
    let q = db.from(table).select('id', { count: 'exact', head: true }).is('deleted_at', null);
    if (status) q = q.eq('status', status);
    return q;
  };

  const [artPub, artDraft, termPub, termDraft, reviewArticles, reviewTerms, recentArticles, recentTerms, scheduled, published, suggestions] = await Promise.all([
    count('articles', 'published'),
    count('articles', 'draft'),
    count('glossary_terms', 'published'),
    count('glossary_terms', 'draft'),
    db.from('articles').select('id, title, next_review_at, review_pending').is('deleted_at', null).or(`review_pending.eq.true,next_review_at.lte.${today}`).limit(5),
    db.from('glossary_terms').select('id, term, next_review_at, review_pending', { count: 'exact' }).is('deleted_at', null).or(`review_pending.eq.true,next_review_at.lte.${today}`).order('term').limit(5),
    db.from('articles').select('id, title, status, published_at, updated_at').is('deleted_at', null).order('updated_at', { ascending: false }).limit(5),
    db.from('glossary_terms').select('id, term, status, published_at, updated_at').is('deleted_at', null).order('updated_at', { ascending: false }).limit(5),
    db.from('articles').select('id, title, published_at').is('deleted_at', null).eq('status', 'published').gt('published_at', now).order('published_at').limit(5),
    db.from('articles').select('id, title, published_at, original_published_at, last_reviewed_at').is('deleted_at', null).eq('status', 'published').lte('published_at', now).limit(500),
    db.from('blog_suggestions').select('id, article:articles!inner(id)', { count: 'exact', head: true }).eq('article.status', 'draft').is('article.deleted_at', null),
  ]);

  const outdated = (published.data ?? []).flatMap((a) => {
    const reason = outdatedReason(a, new Date(now));
    return reason ? [{ id: a.id, title: a.title, reason }] : [];
  });

  const recent = [
    ...(recentArticles.data ?? []).map((a) => ({ id: a.id, label: a.title, href: `/admin/blog/${a.id}`, kind: 'Artigo', status: a.status, published_at: a.published_at, updated_at: a.updated_at })),
    ...(recentTerms.data ?? []).map((t) => ({ id: t.id, label: t.term, href: `/admin/glossario/${t.id}`, kind: 'Termo', status: t.status, published_at: t.published_at, updated_at: t.updated_at })),
  ]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 6);

  const review = [
    ...(reviewArticles.data ?? []).map((a) => ({ id: a.id, label: a.title, href: `/admin/blog/${a.id}`, kind: 'Artigo', due: a.next_review_at, pending: a.review_pending })),
    ...(reviewTerms.data ?? []).map((t) => ({ id: t.id, label: t.term, href: `/admin/glossario/${t.id}`, kind: 'Termo', due: t.next_review_at, pending: t.review_pending })),
  ].slice(0, 6);

  const isEmpty = (artPub.count ?? 0) + (artDraft.count ?? 0) + (termPub.count ?? 0) + (termDraft.count ?? 0) === 0;
  const firstName = staff.fullName.split(/[\s@]/)[0];

  const stats = [
    { label: 'Artigos publicados', value: artPub.count ?? 0, extra: `${artDraft.count ?? 0} em rascunho`, href: '/admin/blog', icon: Newspaper },
    { label: 'Termos publicados', value: termPub.count ?? 0, extra: `${termDraft.count ?? 0} em rascunho`, href: '/admin/glossario', icon: BookA },
    { label: 'Itens para revisar', value: (reviewArticles.data?.length ?? 0) + (reviewTerms.count ?? 0), extra: 'revisão marcada ou vencida', href: '/admin/revisoes', icon: CalendarClock },
  ];

  return (
    <>
      <AdminHeader
        title={`Olá, ${firstName}`}
        description="Resumo do conteúdo do site. Clique em um item para abrir."
        actions={
          <>
            <NewContentButton kind="article" />
            <NewContentButton kind="glossary_term" />
          </>
        }
      />

      {isEmpty ? (
        <div role="status" className="mb-8 rounded-md bg-warning-bg px-5 py-4 text-sm text-ink">
          Ainda não há artigos nem termos no banco. Se o conteúdo do site anterior ainda não foi importado, siga o passo a passo
          em <strong>docs/content-migration.md</strong> (feito uma única vez pela equipe técnica).
        </div>
      ) : null}

      <ul className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, extra, href, icon: Icon }) => (
          <li key={label}>
            <Link href={href} className="group block rounded-md border border-line bg-white p-5 transition-colors hover:border-ink">
              <Icon aria-hidden size={20} className="text-gold-text" />
              <p className="mt-3 font-serif text-4xl leading-none text-ink tabular-nums">{value.toLocaleString('pt-BR')}</p>
              <p className="mt-2 text-sm font-medium text-ink group-hover:underline">{label}</p>
              <p className="text-xs text-muted">{extra}</p>
            </Link>
          </li>
        ))}
      </ul>

      {suggestions.count ? (
        <p className="mt-6 rounded-md border border-line bg-white px-5 py-4 text-sm text-ink">
          <Link href="/admin/sugestoes" className="font-semibold underline">
            {suggestions.count === 1 ? '1 sugestão de artigo espera' : `${suggestions.count} sugestões de artigo esperam`} a sua decisão
          </Link>
        </p>
      ) : null}

      {outdated.length ? (
        <section aria-labelledby="antigos" className="mt-8 rounded-md border border-gold bg-warning-bg px-5 py-4 text-sm text-ink">
          <h2 id="antigos" className="font-sans text-base font-semibold text-ink">
            {outdated.length === 1 ? '1 artigo do blog pode estar desatualizado' : `${outdated.length} artigos do blog podem estar desatualizados`}
          </h2>
          <p className="mt-1">Abra o artigo para atualizar, despublicar ou excluir. Se ele continua valendo, preencha “Revisado em” e o aviso some.</p>
          <ul className="mt-3 max-h-72 divide-y divide-ink/10 overflow-y-auto">
            {outdated.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2">
                <Link href={`/admin/blog/${a.id}`} className="font-medium text-ink hover:underline">{a.title}</Link>
                <span className="text-xs text-muted">{a.reason}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Alterados recentemente">
          {recent.length ? (
            <ul className="divide-y divide-line">
              {recent.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link href={r.href} className="line-clamp-1 font-medium text-ink hover:underline">{r.label}</Link>
                    <p className="text-xs text-muted">{r.kind}, {formatDateTime(r.updated_at)}</p>
                  </div>
                  <StatusBadge status={r.status} scheduled={r.status === 'published' && !!r.published_at && r.published_at > now} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nada por aqui ainda.</p>
          )}
        </Card>

        <Card title="Precisam de revisão" actions={<Link href="/admin/revisoes" className="text-sm text-muted underline hover:text-ink">Ver todos</Link>}>
          {review.length ? (
            <ul className="divide-y divide-line">
              {review.map((r) => (
                <li key={r.id} className="py-2.5">
                  <Link href={r.href} className="line-clamp-1 font-medium text-ink hover:underline">{r.label}</Link>
                  <p className="text-xs text-muted">
                    {r.kind}
                    {r.pending ? ', marcado para revisão' : ''}
                    {r.due ? `, revisão prevista para ${formatDay(r.due)}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nenhum conteúdo com revisão pendente.</p>
          )}
        </Card>

        {scheduled.data?.length ? (
          <Card title="Publicações agendadas">
            <ul className="divide-y divide-line">
              {scheduled.data.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/admin/blog/${a.id}`} className="line-clamp-1 font-medium text-ink hover:underline">{a.title}</Link>
                  <span className="whitespace-nowrap text-xs text-muted">{formatDateTime(a.published_at)}</span>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </>
  );
}
