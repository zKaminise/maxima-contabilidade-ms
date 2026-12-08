import Link from 'next/link';
import { AlertCircle, Search } from 'lucide-react';
import { Pagination } from '@/components/site/pagination';
import { getStaff } from '@/lib/auth/staff';
import { GLOSSARY_LETTERS } from '@/lib/content/text';
import { buildQuery, pageParam, stringParam } from '@/lib/site/params';
import { serverDb } from '@/lib/supabase/server';
import type { ContentKind, ContentStatus } from '@/types/database';
import { EmptyState, formatDateTime } from '../../_components/ui';
import { DeleteRowButton } from './delete-row-button';
import { StatusBadge } from './status-badge';

const PAGE_SIZE = 30;

const STATUS_FILTERS = [
  { value: '', label: 'Todos, menos arquivados' },
  { value: 'rascunho', label: 'Rascunhos' },
  { value: 'publicado', label: 'Publicados' },
  { value: 'agendado', label: 'Agendados' },
  { value: 'arquivado', label: 'Arquivados' },
  { value: 'revisar', label: 'Precisam de revisão' },
] as const;

type SearchParams = Record<string, string | string[] | undefined>;

type ListRow = {
  id: string;
  label: string;
  sub: string | null;
  status: ContentStatus;
  published_at: string | null;
  updated_at: string;
  review_pending: boolean;
};

/** Lista de artigos ou termos com busca, filtros e paginação via URL. */
export async function ContentList({ kind, searchParams }: { kind: ContentKind; searchParams: SearchParams }) {
  const isArticle = kind === 'article';
  const base = isArticle ? '/admin/blog' : '/admin/glossario';
  const q = stringParam(searchParams.busca, 80);
  const status = stringParam(searchParams.status, 20);
  const letter = stringParam(searchParams.letra, 1).toUpperCase();
  const category = stringParam(searchParams.categoria, 36);
  const page = pageParam(searchParams.pagina);
  const nowIso = new Date().toISOString();

  const db = await serverDb();
  // Excluir é só para administradores (o banco também confere).
  const canDelete = (await getStaff())?.role === 'admin';
  const categories = isArticle
    ? ((await db.from('categories').select('id, name').eq('content_type', 'article').order('sort_order')).data ?? [])
    : [];

  let rows: ListRow[] = [];
  let total = 0;
  const from = (page - 1) * PAGE_SIZE;
  const safeQ = q.replace(/[%_,()]/g, ' ').trim();

  if (isArticle) {
    let req = db
      .from('articles')
      .select('id, title, slug, status, published_at, updated_at, review_pending, category:categories(name)', { count: 'exact' })
      .is('deleted_at', null);
    if (safeQ) req = req.or(`title.ilike.%${safeQ}%,slug.ilike.%${safeQ}%`);
    if (category) req = req.eq('category_id', category);
    req = applyStatus(req, status, nowIso);
    const { data, count } = await req.order('updated_at', { ascending: false }).range(from, from + PAGE_SIZE - 1);
    total = count ?? 0;
    rows = (data ?? []).map((a) => ({
      id: a.id,
      label: a.title,
      sub: (a as unknown as { category: { name: string } | null }).category?.name ?? null,
      status: a.status,
      published_at: a.published_at,
      updated_at: a.updated_at,
      review_pending: a.review_pending,
    }));
  } else {
    let req = db
      .from('glossary_terms')
      .select('id, term, title, status, published_at, updated_at, review_pending', { count: 'exact' })
      .is('deleted_at', null);
    if (safeQ) req = req.or(`term.ilike.%${safeQ}%,title.ilike.%${safeQ}%`);
    if (letter && GLOSSARY_LETTERS.includes(letter)) req = req.eq('alphabet_letter', letter);
    req = applyStatus(req, status, nowIso);
    const sortByUpdate = !!status || !!safeQ ? false : !letter;
    const { data, count } = await (sortByUpdate ? req.order('updated_at', { ascending: false }) : req.order('term')).range(from, from + PAGE_SIZE - 1);
    total = count ?? 0;
    rows = (data ?? []).map((t) => ({
      id: t.id,
      label: t.term,
      sub: t.title !== t.term ? t.title : null,
      status: t.status,
      published_at: t.published_at,
      updated_at: t.updated_at,
      review_pending: t.review_pending,
    }));
  }

  // Quais itens publicados têm alterações salvas ainda não publicadas.
  const ids = rows.filter((r) => r.status === 'published').map((r) => r.id);
  const fk = isArticle ? 'article_id' : 'term_id';
  const pending = new Set<string>();
  if (ids.length) {
    const { data } = await db.from('content_drafts').select(fk).in(fk, ids);
    for (const d of data ?? []) pending.add((d as Record<string, string>)[fk]);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const params = { busca: q, status, letra: letter, categoria: category };
  const hrefFor = (p: number) => `${base}${buildQuery({ ...params, pagina: p })}`;

  return (
    <div>
      <form method="get" action={base} className="flex flex-wrap items-end gap-3 rounded-md border border-line bg-white p-4" role="search">
        <div className="min-w-[14rem] flex-1">
          <label htmlFor="busca" className="block text-sm font-medium">Buscar</label>
          <div className="relative mt-1.5">
            <Search aria-hidden size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input id="busca" name="busca" defaultValue={q} className="field pl-9" placeholder={isArticle ? 'Título ou endereço' : 'Termo ou título'} />
          </div>
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium">Situação</label>
          <select id="status" name="status" defaultValue={status} className="field mt-1.5">
            {STATUS_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>
        {isArticle ? (
          <div>
            <label htmlFor="categoria" className="block text-sm font-medium">Categoria</label>
            <select id="categoria" name="categoria" defaultValue={category} className="field mt-1.5">
              <option value="">Todas</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label htmlFor="letra" className="block text-sm font-medium">Letra</label>
            <select id="letra" name="letra" defaultValue={letter} className="field mt-1.5">
              <option value="">Todas</option>
              {GLOSSARY_LETTERS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        )}
        <button type="submit" className="btn btn-outline">Filtrar</button>
        {q || status || letter || category ? (
          <Link href={base} className="inline-flex min-h-11 items-center text-sm text-muted underline hover:text-ink">Limpar filtros</Link>
        ) : null}
      </form>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {total === 1 ? '1 item' : `${total.toLocaleString('pt-BR')} itens`}
        {totalPages > 1 ? `, página ${page} de ${totalPages}` : ''}
      </p>

      {rows.length === 0 ? (
        <div className="mt-3">
          <EmptyState title={q || status || letter || category ? 'Nada encontrado com esses filtros.' : isArticle ? 'Ainda não há artigos.' : 'Ainda não há termos.'}>
            {q || status || letter || category ? 'Tente outra palavra ou limpe os filtros.' : 'Use o botão acima para criar o primeiro.'}
          </EmptyState>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-md border border-line bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line bg-paper text-xs text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">{isArticle ? 'Título' : 'Termo'}</th>
                <th scope="col" className="px-4 py-3 font-medium">Situação</th>
                <th scope="col" className="px-4 py-3 font-medium">Última alteração</th>
                {canDelete ? <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Ações</span></th> : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => {
                const scheduled = r.status === 'published' && !!r.published_at && r.published_at > nowIso;
                return (
                  <tr key={r.id} className="hover:bg-paper">
                    <td className="px-4 py-3">
                      <Link href={`${base}/${r.id}`} className="font-medium text-ink hover:underline">
                        {r.label || 'Sem título'}
                      </Link>
                      {r.sub ? <p className="mt-0.5 line-clamp-1 text-xs text-muted">{r.sub}</p> : null}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={r.status} scheduled={scheduled} />
                        {pending.has(r.id) ? <span className="text-xs text-gold-text">alterações não publicadas</span> : null}
                        {r.review_pending ? (
                          <span className="inline-flex items-center gap-1 text-xs text-danger">
                            <AlertCircle aria-hidden size={13} /> revisar
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDateTime(r.updated_at)}</td>
                    {canDelete ? (
                      <td className="w-px px-4 py-2 text-right">
                        <DeleteRowButton kind={kind} id={r.id} label={r.label || 'Sem título'} live={r.status === 'published' && !scheduled} />
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
    </div>
  );
}

type Filterable<T> = {
  eq(column: string, value: string | boolean): T;
  neq(column: string, value: string): T;
  gt(column: string, value: string): T;
  lte(column: string, value: string): T;
  or(filters: string): T;
};

function applyStatus<T extends Filterable<T>>(req: T, status: string, nowIso: string): T {
  switch (status) {
    case 'rascunho':
      return req.eq('status', 'draft');
    case 'publicado':
      return req.eq('status', 'published').lte('published_at', nowIso);
    case 'agendado':
      return req.eq('status', 'published').gt('published_at', nowIso);
    case 'arquivado':
      return req.eq('status', 'archived');
    case 'revisar':
      return req.or(`review_pending.eq.true,next_review_at.lte.${nowIso.slice(0, 10)}`);
    default:
      return req.neq('status', 'archived');
  }
}
