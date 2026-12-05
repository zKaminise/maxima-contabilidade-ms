-- =============================================================================
-- Fluxo editorial transacional (rascunho → publicação → revisão/restauração),
-- busca pública e utilitários administrativos.
-- Todas as funções de escrita são SECURITY INVOKER: as políticas RLS continuam
-- valendo para quem as executa.
-- =============================================================================

-- Situação de revisão calculada a partir das datas --------------------------
create or replace function public.review_state(p_next_review date, p_pending boolean)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when coalesce(p_pending, false) then 'aguardando'
    when p_next_review is null then 'sem_data'
    when p_next_review < current_date then 'vencida'
    when p_next_review <= current_date + 30 then 'proxima'
    else 'em_dia'
  end
$$;

-- Helpers de conversão de arrays JSON ---------------------------------------
create or replace function public.jsonb_uuid_array(p jsonb)
returns uuid[] language sql immutable set search_path = '' as $$
  select coalesce(array(select (jsonb_array_elements_text(coalesce(p, '[]'::jsonb)))::uuid), '{}')
$$;

create or replace function public.jsonb_text_array(p jsonb)
returns text[] language sql immutable set search_path = '' as $$
  select coalesce(array(select trim(x) from jsonb_array_elements_text(coalesce(p, '[]'::jsonb)) x where trim(x) <> ''), '{}')
$$;

-- Snapshot completo (campos + relações) de um conteúdo -----------------------
create or replace function public.content_snapshot(p_kind public.content_kind, p_id uuid)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  result jsonb;
begin
  if p_kind = 'article' then
    select to_jsonb(a) - 'search_document' - 'content_text'
      || jsonb_build_object(
        'tag_ids', coalesce((select jsonb_agg(tag_id) from public.article_tags where article_id = a.id), '[]'::jsonb),
        'glossary_term_ids', coalesce((select jsonb_agg(term_id) from public.article_glossary_relations where article_id = a.id), '[]'::jsonb),
        'references', coalesce((select jsonb_agg(jsonb_build_object('title', r.title, 'url', r.url, 'institution', r.institution, 'accessed_at', r.accessed_at, 'published_at', r.published_at) order by r.sort_order) from public.content_references r where r.article_id = a.id), '[]'::jsonb),
        'content_text', a.content_text
      )
    into result from public.articles a where a.id = p_id;
  else
    select to_jsonb(t) - 'search_document' - 'term_normalized' - 'content_text'
      || jsonb_build_object(
        'related_term_ids', coalesce((select jsonb_agg(related_term_id) from public.glossary_related_terms where term_id = t.id), '[]'::jsonb),
        'article_ids', coalesce((select jsonb_agg(article_id) from public.article_glossary_relations where term_id = t.id), '[]'::jsonb),
        'references', coalesce((select jsonb_agg(jsonb_build_object('title', r.title, 'url', r.url, 'institution', r.institution, 'accessed_at', r.accessed_at, 'published_at', r.published_at) order by r.sort_order) from public.content_references r where r.term_id = t.id), '[]'::jsonb),
        'content_text', t.content_text
      )
    into result from public.glossary_terms t where t.id = p_id;
  end if;
  return result;
end;
$$;

-- Aplica dados editáveis às colunas "vivas" e às relações --------------------
create or replace function public.apply_content_data(p_kind public.content_kind, p_id uuid, p_data jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  a public.articles;
  t public.glossary_terms;
  ref jsonb;
  i integer := 0;
begin
  if p_kind = 'article' then
    a := jsonb_populate_record(null::public.articles, p_data);
    update public.articles set
      title = a.title, subtitle = nullif(a.subtitle, ''), slug = a.slug, excerpt = coalesce(a.excerpt, ''),
      content_json = coalesce(a.content_json, '{"type":"doc","content":[]}'::jsonb),
      content_text = coalesce(a.content_text, ''), reading_minutes = greatest(1, coalesce(a.reading_minutes, 1)),
      author_name = nullif(a.author_name, ''), author_id = a.author_id, category_id = a.category_id,
      cover_image_id = a.cover_image_id, cover_alt = nullif(a.cover_alt, ''), share_image_id = a.share_image_id,
      featured = coalesce(a.featured, false), original_published_at = coalesce(a.original_published_at, original_published_at),
      last_reviewed_at = a.last_reviewed_at, next_review_at = a.next_review_at, reviewed_by = nullif(a.reviewed_by, ''),
      review_notes = nullif(a.review_notes, ''), review_pending = coalesce(a.review_pending, false),
      seo_title = nullif(a.seo_title, ''), seo_description = nullif(a.seo_description, ''),
      updated_by = (select auth.uid())
    where id = p_id;

    if p_data ? 'tag_ids' then
      delete from public.article_tags where article_id = p_id;
      insert into public.article_tags (article_id, tag_id)
      select p_id, x from unnest(public.jsonb_uuid_array(p_data -> 'tag_ids')) x on conflict do nothing;
    end if;
    if p_data ? 'glossary_term_ids' then
      delete from public.article_glossary_relations where article_id = p_id;
      insert into public.article_glossary_relations (article_id, term_id)
      select p_id, x from unnest(public.jsonb_uuid_array(p_data -> 'glossary_term_ids')) x on conflict do nothing;
    end if;
    if p_data ? 'references' then
      delete from public.content_references where article_id = p_id;
      for ref in select * from jsonb_array_elements(coalesce(p_data -> 'references', '[]'::jsonb)) loop
        i := i + 1;
        insert into public.content_references (article_id, title, url, institution, accessed_at, published_at, sort_order)
        values (p_id, ref ->> 'title', nullif(ref ->> 'url', ''), nullif(ref ->> 'institution', ''),
                nullif(ref ->> 'accessed_at', '')::date, nullif(ref ->> 'published_at', '')::date, i);
      end loop;
    end if;
  else
    t := jsonb_populate_record(null::public.glossary_terms, p_data);
    update public.glossary_terms set
      term = t.term, title = t.title, slug = t.slug, alphabet_letter = t.alphabet_letter,
      short_definition = coalesce(t.short_definition, ''),
      content_json = coalesce(t.content_json, '{"type":"doc","content":[]}'::jsonb),
      content_text = coalesce(t.content_text, ''), reading_minutes = greatest(1, coalesce(t.reading_minutes, 1)),
      category_id = t.category_id, synonyms = public.jsonb_text_array(p_data -> 'synonyms'),
      keywords = public.jsonb_text_array(p_data -> 'keywords'), featured = coalesce(t.featured, false),
      last_reviewed_at = t.last_reviewed_at, next_review_at = t.next_review_at, reviewed_by = nullif(t.reviewed_by, ''),
      review_notes = nullif(t.review_notes, ''), review_pending = coalesce(t.review_pending, false),
      seo_title = nullif(t.seo_title, ''), seo_description = nullif(t.seo_description, ''),
      updated_by = (select auth.uid())
    where id = p_id;

    if p_data ? 'related_term_ids' then
      delete from public.glossary_related_terms where term_id = p_id;
      insert into public.glossary_related_terms (term_id, related_term_id)
      select p_id, x from unnest(public.jsonb_uuid_array(p_data -> 'related_term_ids')) x where x <> p_id on conflict do nothing;
    end if;
    if p_data ? 'article_ids' then
      delete from public.article_glossary_relations where term_id = p_id;
      insert into public.article_glossary_relations (article_id, term_id)
      select x, p_id from unnest(public.jsonb_uuid_array(p_data -> 'article_ids')) x on conflict do nothing;
    end if;
    if p_data ? 'references' then
      delete from public.content_references where term_id = p_id;
      for ref in select * from jsonb_array_elements(coalesce(p_data -> 'references', '[]'::jsonb)) loop
        i := i + 1;
        insert into public.content_references (term_id, title, url, institution, accessed_at, published_at, sort_order)
        values (p_id, ref ->> 'title', nullif(ref ->> 'url', ''), nullif(ref ->> 'institution', ''),
                nullif(ref ->> 'accessed_at', '')::date, nullif(ref ->> 'published_at', '')::date, i);
      end loop;
    end if;
  end if;
end;
$$;

-- Estado atual (status/versão) com bloqueio de linha --------------------------
create or replace function public.lock_content(p_kind public.content_kind, p_id uuid, out o_status public.content_status, out o_version integer, out o_published_at timestamptz)
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
  if p_kind = 'article' then
    select status, version, published_at into o_status, o_version, o_published_at from public.articles where id = p_id and deleted_at is null for update;
  else
    select status, version, published_at into o_status, o_version, o_published_at from public.glossary_terms where id = p_id and deleted_at is null for update;
  end if;
  if o_version is null then
    raise exception 'Conteúdo não encontrado.' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.bump_version(p_kind public.content_kind, p_id uuid)
returns integer language plpgsql set search_path = '' as $$
declare v integer;
begin
  if p_kind = 'article' then
    update public.articles set version = version + 1, updated_by = (select auth.uid()) where id = p_id returning version into v;
  else
    update public.glossary_terms set version = version + 1, updated_by = (select auth.uid()) where id = p_id returning version into v;
  end if;
  return v;
end;
$$;

create or replace function public.log_revision(p_kind public.content_kind, p_id uuid, p_action text, p_note text default null)
returns void language plpgsql set search_path = '' as $$
declare
  snap jsonb := public.content_snapshot(p_kind, p_id);
begin
  insert into public.content_revisions (article_id, term_id, version, action, status, snapshot, note, created_by)
  values (
    case when p_kind = 'article' then p_id end,
    case when p_kind = 'glossary_term' then p_id end,
    (snap ->> 'version')::integer, p_action, (snap ->> 'status')::public.content_status, snap, p_note, (select auth.uid())
  );
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values ((select auth.uid()), p_action, p_kind::text, p_id::text, jsonb_build_object('version', snap ->> 'version', 'slug', snap ->> 'slug'));
end;
$$;

-- Criar conteúdo (sempre como rascunho) -------------------------------------
create or replace function public.create_content(p_kind public.content_kind, p_data jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if not public.is_staff() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
  if p_kind = 'article' then
    insert into public.articles (title, slug, status, created_by, updated_by, author_id)
    values (p_data ->> 'title', p_data ->> 'slug', 'draft', (select auth.uid()), (select auth.uid()), (select auth.uid()))
    returning id into new_id;
  else
    insert into public.glossary_terms (term, title, slug, alphabet_letter, status, created_by, updated_by)
    values (p_data ->> 'term', p_data ->> 'title', p_data ->> 'slug', p_data ->> 'alphabet_letter', 'draft', (select auth.uid()), (select auth.uid()))
    returning id into new_id;
  end if;
  perform public.apply_content_data(p_kind, new_id, p_data);
  perform public.log_revision(p_kind, new_id, 'create');
  return new_id;
end;
$$;

-- Salvar (rascunho/autosave). Conteúdo publicado mantém a versão pública e
-- guarda as alterações em content_drafts até a publicação explícita.
create or replace function public.save_content(p_kind public.content_kind, p_id uuid, p_data jsonb, p_expected_version integer)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  cur record;
  v integer;
begin
  select * into cur from public.lock_content(p_kind, p_id);
  if cur.o_version <> p_expected_version then
    raise exception 'Este conteúdo foi alterado em outra sessão. Recarregue a página para continuar.' using errcode = '40001';
  end if;

  if cur.o_status = 'published' then
    if p_kind = 'article' then
      insert into public.content_drafts (article_id, data, base_version, updated_by, updated_at)
      values (p_id, p_data, cur.o_version, (select auth.uid()), now())
      on conflict (article_id) do update set data = excluded.data, base_version = excluded.base_version,
        updated_by = excluded.updated_by, updated_at = excluded.updated_at;
    else
      insert into public.content_drafts (term_id, data, base_version, updated_by, updated_at)
      values (p_id, p_data, cur.o_version, (select auth.uid()), now())
      on conflict (term_id) do update set data = excluded.data, base_version = excluded.base_version,
        updated_by = excluded.updated_by, updated_at = excluded.updated_at;
    end if;
    v := cur.o_version;
    return jsonb_build_object('version', v, 'has_pending_draft', true);
  end if;

  perform public.apply_content_data(p_kind, p_id, p_data);
  v := public.bump_version(p_kind, p_id);
  return jsonb_build_object('version', v, 'has_pending_draft', false);
end;
$$;

-- Publicar / atualizar publicação -------------------------------------------
create or replace function public.publish_content(p_kind public.content_kind, p_id uuid, p_data jsonb, p_expected_version integer, p_publish_at timestamptz default null)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  cur record;
  v integer;
  action text;
begin
  select * into cur from public.lock_content(p_kind, p_id);
  if cur.o_version <> p_expected_version then
    raise exception 'Este conteúdo foi alterado em outra sessão. Recarregue a página para continuar.' using errcode = '40001';
  end if;
  action := case when cur.o_status = 'published' then 'update' else 'publish' end;

  perform public.apply_content_data(p_kind, p_id, p_data);
  if p_kind = 'article' then
    update public.articles set status = 'published',
      published_at = coalesce(p_publish_at, case when cur.o_status = 'published' then cur.o_published_at end, cur.o_published_at, now())
    where id = p_id;
    delete from public.content_drafts where article_id = p_id;
  else
    update public.glossary_terms set status = 'published',
      published_at = coalesce(p_publish_at, case when cur.o_status = 'published' then cur.o_published_at end, cur.o_published_at, now())
    where id = p_id;
    delete from public.content_drafts where term_id = p_id;
  end if;
  v := public.bump_version(p_kind, p_id);
  perform public.log_revision(p_kind, p_id, action);
  return jsonb_build_object('version', v, 'action', action);
end;
$$;

-- Despublicar / arquivar / voltar para rascunho ------------------------------
create or replace function public.set_content_status(p_kind public.content_kind, p_id uuid, p_status public.content_status, p_expected_version integer)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  cur record;
  v integer;
begin
  if p_status = 'published' then
    raise exception 'Use publish_content para publicar.' using errcode = '22023';
  end if;
  select * into cur from public.lock_content(p_kind, p_id);
  if cur.o_version <> p_expected_version then
    raise exception 'Este conteúdo foi alterado em outra sessão. Recarregue a página para continuar.' using errcode = '40001';
  end if;
  if p_kind = 'article' then
    update public.articles set status = p_status where id = p_id;
  else
    update public.glossary_terms set status = p_status where id = p_id;
  end if;
  -- Ao sair de "publicado", alterações pendentes voltam a ser a versão de trabalho.
  if cur.o_status = 'published' then
    perform public.apply_content_data(p_kind, p_id, d.data)
    from public.content_drafts d
    where (p_kind = 'article' and d.article_id = p_id) or (p_kind = 'glossary_term' and d.term_id = p_id);
    delete from public.content_drafts where article_id = p_id or term_id = p_id;
  end if;
  v := public.bump_version(p_kind, p_id);
  perform public.log_revision(p_kind, p_id, case p_status when 'archived' then 'archive' else 'unpublish' end);
  return jsonb_build_object('version', v);
end;
$$;

-- Descartar alterações pendentes de um conteúdo publicado --------------------
create or replace function public.discard_content_draft(p_kind public.content_kind, p_id uuid)
returns void language plpgsql set search_path = '' as $$
begin
  if not public.is_staff() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
  delete from public.content_drafts where (p_kind = 'article' and article_id = p_id) or (p_kind = 'glossary_term' and term_id = p_id);
end;
$$;

-- Restaurar versão: nunca apaga histórico; gera nova versão de trabalho -----
create or replace function public.restore_content_revision(p_revision_id uuid)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  rev public.content_revisions;
  kind public.content_kind;
  content_id uuid;
  cur record;
  data jsonb;
  v integer;
begin
  select * into rev from public.content_revisions where id = p_revision_id;
  if rev.id is null then
    raise exception 'Versão não encontrada.' using errcode = 'P0002';
  end if;
  kind := case when rev.article_id is not null then 'article'::public.content_kind else 'glossary_term'::public.content_kind end;
  content_id := coalesce(rev.article_id, rev.term_id);
  select * into cur from public.lock_content(kind, content_id);

  -- Mantém o slug atual para não quebrar URLs; o restante volta ao snapshot.
  data := rev.snapshot - 'id' - 'status' - 'version' - 'published_at' - 'created_at' - 'created_by' - 'deleted_at';
  data := jsonb_set(data, '{slug}', to_jsonb((public.content_snapshot(kind, content_id)) ->> 'slug'));

  if cur.o_status = 'published' then
    if kind = 'article' then
      delete from public.content_drafts where article_id = content_id;
      insert into public.content_drafts (article_id, data, base_version, updated_by) values (content_id, data, cur.o_version, (select auth.uid()));
    else
      delete from public.content_drafts where term_id = content_id;
      insert into public.content_drafts (term_id, data, base_version, updated_by) values (content_id, data, cur.o_version, (select auth.uid()));
    end if;
    v := cur.o_version;
  else
    perform public.apply_content_data(kind, content_id, data);
    v := public.bump_version(kind, content_id);
  end if;
  perform public.log_revision(kind, content_id, 'restore', 'Restaurado a partir da versão ' || rev.version);
  return jsonb_build_object('version', v, 'kind', kind, 'id', content_id, 'pending_draft', cur.o_status = 'published');
end;
$$;

-- Exclusão controlada (soft delete) -----------------------------------------
create or replace function public.soft_delete_content(p_kind public.content_kind, p_id uuid)
returns void language plpgsql set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Somente administradores podem excluir conteúdos.' using errcode = '42501';
  end if;
  if p_kind = 'article' then
    update public.articles set deleted_at = now(), status = 'archived', featured = false where id = p_id;
  else
    update public.glossary_terms set deleted_at = now(), status = 'archived', featured = false where id = p_id;
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id) values ((select auth.uid()), 'delete', p_kind::text, p_id::text);
end;
$$;

-- ---------------------------------------------------------------------------
-- Busca pública (insensível a acentos e maiúsculas)
-- ---------------------------------------------------------------------------
create or replace function public.build_prefix_tsquery(p_query text)
returns tsquery
language sql
immutable
set search_path = ''
as $$
  select case when string_agg(tok, ' & ') is null then null
    else to_tsquery('portuguese', string_agg(tok || ':*', ' & ')) end
  from (
    select regexp_replace(w, '[^a-z0-9]', '', 'g') as tok
    from regexp_split_to_table(public.normalize_text(p_query), '\s+') w
  ) s
  where length(tok) >= 2
$$;

create or replace function public.search_glossary(
  p_query text default null,
  p_letter text default null,
  p_category uuid default null,
  p_limit integer default 30,
  p_offset integer default 0
)
returns table (
  id uuid, term text, title text, slug text, alphabet_letter text, short_definition text,
  category_id uuid, featured boolean, updated_at timestamptz, rank real, total_count bigint
)
language sql
stable
set search_path = ''
as $$
  with q as (
    select public.build_prefix_tsquery(p_query) as tsq, public.normalize_text(trim(coalesce(p_query, ''))) as norm
  )
  select g.id, g.term, g.title, g.slug, g.alphabet_letter, g.short_definition, g.category_id, g.featured, g.updated_at,
    (case when q.tsq is null then 0 else ts_rank(g.search_document, q.tsq) end
      + case when q.norm <> '' and g.term_normalized like q.norm || '%' then 1 else 0 end)::real as rank,
    count(*) over () as total_count
  from public.glossary_terms g, q
  where g.status = 'published' and g.deleted_at is null and g.published_at <= now()
    and (p_letter is null or g.alphabet_letter = p_letter)
    and (p_category is null or g.category_id = p_category)
    and (q.norm = '' or g.search_document @@ q.tsq or g.term_normalized like '%' || q.norm || '%')
  order by (case when q.norm = '' then 0 else 1 end) desc, rank desc, g.term_normalized asc
  limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0)
$$;

create or replace function public.glossary_letter_counts()
returns table (letter text, total bigint)
language sql
stable
set search_path = ''
as $$
  select alphabet_letter, count(*)
  from public.glossary_terms
  where status = 'published' and deleted_at is null and published_at <= now()
  group by alphabet_letter
  order by alphabet_letter
$$;

create or replace function public.search_articles(
  p_query text default null,
  p_category uuid default null,
  p_tag uuid default null,
  p_limit integer default 9,
  p_offset integer default 0
)
returns table (id uuid, total_count bigint)
language sql
stable
set search_path = ''
as $$
  with q as (select public.build_prefix_tsquery(p_query) as tsq, public.normalize_text(trim(coalesce(p_query, ''))) as norm)
  select a.id, count(*) over () as total_count
  from public.articles a, q
  where a.status = 'published' and a.deleted_at is null and a.published_at <= now()
    and (p_category is null or a.category_id = p_category)
    and (p_tag is null or exists (select 1 from public.article_tags t where t.article_id = a.id and t.tag_id = p_tag))
    and (q.norm = '' or a.search_document @@ q.tsq or public.normalize_text(a.title) like '%' || q.norm || '%')
  order by case when q.tsq is null then 0 else ts_rank(a.search_document, q.tsq) end desc, a.published_at desc
  limit least(greatest(p_limit, 1), 50) offset greatest(p_offset, 0)
$$;

-- ---------------------------------------------------------------------------
-- Administração de usuários (somente admin)
-- ---------------------------------------------------------------------------
create or replace function public.admin_list_users()
returns table (id uuid, email text, full_name text, role public.app_role, active boolean, last_sign_in_at timestamptz, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
  return query
    select p.id, u.email::text, p.full_name, p.role, p.active, u.last_sign_in_at, p.created_at
    from public.profiles p join auth.users u on u.id = p.id
    order by p.created_at;
end;
$$;

-- Promove o primeiro administrador. Só funciona enquanto não existir nenhum
-- admin, e deve ser executado no SQL Editor do Supabase (veja docs/deployment.md).
create or replace function public.bootstrap_first_admin(p_email text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
begin
  if exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'Já existe um administrador. Use o painel para gerenciar usuários.';
  end if;
  select id into uid from auth.users where lower(email) = lower(p_email);
  if uid is null then
    raise exception 'Usuário % não encontrado em Authentication > Users.', p_email;
  end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  update public.profiles set role = 'admin', active = true where id = uid;
  return 'Administrador configurado: ' || p_email;
end;
$$;

-- Funções que não devem ser chamadas por visitantes/usuários via API
revoke execute on function public.bootstrap_first_admin(text) from public, anon, authenticated;
revoke execute on function public.apply_content_data(public.content_kind, uuid, jsonb) from public, anon;
revoke execute on function public.lock_content(public.content_kind, uuid) from public, anon;
revoke execute on function public.bump_version(public.content_kind, uuid) from public, anon;
revoke execute on function public.log_revision(public.content_kind, uuid, text, text) from public, anon;
revoke execute on function public.create_content(public.content_kind, jsonb) from public, anon;
revoke execute on function public.save_content(public.content_kind, uuid, jsonb, integer) from public, anon;
revoke execute on function public.publish_content(public.content_kind, uuid, jsonb, integer, timestamptz) from public, anon;
revoke execute on function public.set_content_status(public.content_kind, uuid, public.content_status, integer) from public, anon;
revoke execute on function public.discard_content_draft(public.content_kind, uuid) from public, anon;
revoke execute on function public.restore_content_revision(uuid) from public, anon;
revoke execute on function public.soft_delete_content(public.content_kind, uuid) from public, anon;
revoke execute on function public.admin_list_users() from public, anon;
revoke execute on function public.content_snapshot(public.content_kind, uuid) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_privileges() from public, anon, authenticated;
revoke execute on function public.register_slug_redirect() from public, anon, authenticated;
revoke execute on function public.trim_content_revisions() from public, anon, authenticated;
revoke execute on function public.trim_audit_logs() from public, anon, authenticated;
