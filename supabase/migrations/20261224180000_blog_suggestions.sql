-- =============================================================================
-- Sugestões do blog: um robô lê fontes oficiais, escreve o artigo com IA e deixa
-- em rascunho para a equipe aprovar, editar ou negar (ou publica sozinho, se a
-- cliente ligar a publicação automática).
--
-- O robô não tem login nem usa service role. Ele grava só pelas funções
-- blog_robot_* abaixo, que exigem um segredo. Aqui fica apenas o hash dele.
-- =============================================================================

-- Regras escolhidas no painel (linha única) ----------------------------------
create table public.blog_robot_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default false,
  auto_publish boolean not null default false,
  daily_limit integer not null default 5 check (daily_limit between 1 and 30),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);
insert into public.blog_robot_settings (id) values (true);

-- Hash do segredo do robô: nenhum papel da API lê ou grava esta tabela.
create table public.blog_robot_key (
  id boolean primary key default true check (id),
  secret_hash text not null check (secret_hash ~ '^[0-9a-f]{64}$')
);

-- Notícias já avaliadas (para nunca repetir) e o artigo que saiu de cada uma ---
create table public.blog_suggestions (
  id uuid primary key default gen_random_uuid(),
  source_url text not null unique check (source_url ~ '^https://' and char_length(source_url) <= 2048),
  source_title text not null check (char_length(source_title) between 1 and 300),
  source_name text not null check (char_length(source_name) between 1 and 120),
  source_published_at timestamptz,
  article_id uuid references public.articles (id) on delete set null,
  result text not null check (result in ('sugerido', 'ignorado')),
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);
create index blog_suggestions_article_idx on public.blog_suggestions (article_id);
create index blog_suggestions_created_idx on public.blog_suggestions (created_at desc);

-- Histórico das buscas -------------------------------------------------------
create table public.blog_robot_runs (
  id bigint generated always as identity primary key,
  origin text not null check (origin in ('agenda', 'painel')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  found integer not null default 0,
  created integer not null default 0,
  published integer not null default 0,
  message text check (char_length(message) <= 500),
  failed boolean not null default false,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0
);
create index blog_robot_runs_started_idx on public.blog_robot_runs (started_at desc);

alter table public.blog_robot_settings enable row level security;
alter table public.blog_robot_key enable row level security;
alter table public.blog_suggestions enable row level security;
alter table public.blog_robot_runs enable row level security;
revoke all on public.blog_robot_settings, public.blog_robot_key, public.blog_suggestions, public.blog_robot_runs from anon, authenticated;
grant select on public.blog_robot_settings, public.blog_suggestions, public.blog_robot_runs to authenticated;

create policy "Equipe lê as regras do robô" on public.blog_robot_settings
  for select to authenticated using ((select public.is_staff()));
create policy "Equipe lê as sugestões" on public.blog_suggestions
  for select to authenticated using ((select public.is_staff()));
create policy "Equipe lê as buscas do robô" on public.blog_robot_runs
  for select to authenticated using ((select public.is_staff()));

-- ---------------------------------------------------------------------------
-- Painel
-- ---------------------------------------------------------------------------

-- Salva as regras. p_secret_hash conecta o robô (ou acompanha a troca da chave).
create or replace function public.save_blog_robot(p_enabled boolean, p_auto_publish boolean, p_daily_limit integer, p_secret_hash text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
  update public.blog_robot_settings set
    enabled = p_enabled, auto_publish = p_auto_publish, daily_limit = p_daily_limit,
    updated_at = now(), updated_by = (select auth.uid())
  where id;
  if p_secret_hash is not null then
    insert into public.blog_robot_key (id, secret_hash) values (true, p_secret_hash)
    on conflict (id) do update set secret_hash = excluded.secret_hash;
  end if;
  insert into public.audit_logs (actor_id, action, entity_type, details)
  values ((select auth.uid()), 'update', 'blog_robot', jsonb_build_object('enabled', p_enabled, 'auto_publish', p_auto_publish, 'daily_limit', p_daily_limit));
end;
$$;

-- Aprovar: publica a sugestão como está. Roda com a RLS de quem chama.
create or replace function public.approve_suggestion(p_article_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  cur record;
begin
  select * into cur from public.lock_content('article', p_article_id);
  if cur.o_status <> 'draft' or not exists (select 1 from public.blog_suggestions s where s.article_id = p_article_id) then
    raise exception 'Sugestão não encontrada.' using errcode = 'P0002';
  end if;
  perform public.publish_content('article', p_article_id, public.content_snapshot('article', p_article_id), cur.o_version);
end;
$$;

-- Negar: exclui o rascunho sugerido. O endereço da notícia continua guardado,
-- então ela não volta a ser sugerida.
create or replace function public.deny_suggestion(p_article_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  cur record;
begin
  select * into cur from public.lock_content('article', p_article_id);
  if cur.o_status <> 'draft' or not exists (select 1 from public.blog_suggestions s where s.article_id = p_article_id) then
    raise exception 'Sugestão não encontrada.' using errcode = 'P0002';
  end if;
  update public.articles set deleted_at = now(), status = 'archived', featured = false where id = p_article_id;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id)
  values ((select auth.uid()), 'deny_suggestion', 'article', p_article_id::text);
end;
$$;

-- ---------------------------------------------------------------------------
-- Robô (sem sessão): cada chamada confere o segredo
-- ---------------------------------------------------------------------------
create or replace function public.blog_robot_connected(p_secret text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.blog_robot_key k
    where k.secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')
  )
$$;

create or replace function public.assert_blog_robot(p_secret text)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.blog_robot_connected(p_secret) then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
end;
$$;

create or replace function public.blog_robot_created_today()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.blog_suggestions s
  where s.result = 'sugerido'
    and s.created_at >= (date_trunc('day', now() at time zone 'America/Campo_Grande') at time zone 'America/Campo_Grande')
$$;

-- Abre uma busca e devolve o que o robô precisa saber. run_id nulo = nada a fazer.
create or replace function public.blog_robot_start(p_secret text, p_origin text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg public.blog_robot_settings;
  v_remaining integer;
  v_run bigint;
begin
  perform public.assert_blog_robot(p_secret);
  perform pg_advisory_xact_lock(hashtext('blog_robot'));
  select * into cfg from public.blog_robot_settings where id;
  if p_origin = 'agenda' and not cfg.enabled then
    return jsonb_build_object('stop', 'desligado');
  end if;
  -- Uma busca dura no máximo 5 minutos; duas ao mesmo tempo gastariam em dobro.
  if exists (select 1 from public.blog_robot_runs r where r.finished_at is null and r.started_at > now() - interval '6 minutes') then
    return jsonb_build_object('stop', 'ocupado');
  end if;
  v_remaining := cfg.daily_limit - public.blog_robot_created_today();
  if v_remaining <= 0 then
    return jsonb_build_object('stop', 'limite');
  end if;
  -- Sem ninguém olhando a fila, parar é melhor do que acumular notícia velha.
  if not cfg.auto_publish and (
    select count(*) from public.blog_suggestions s join public.articles a on a.id = s.article_id
    where a.status = 'draft' and a.deleted_at is null
  ) >= 60 then
    return jsonb_build_object('stop', 'fila');
  end if;

  delete from public.blog_robot_runs r where r.started_at < now() - interval '180 days';
  insert into public.blog_robot_runs (origin) values (p_origin) returning id into v_run;
  return jsonb_build_object(
    'run_id', v_run,
    'remaining', v_remaining,
    'known_urls', coalesce((select jsonb_agg(s.source_url) from public.blog_suggestions s where s.created_at > now() - interval '60 days'), '[]'::jsonb),
    'recent_titles', coalesce((select jsonb_agg(t.title) from (
      select a.title from public.articles a
      where a.created_at > now() - interval '45 days' order by a.created_at desc limit 80) t), '[]'::jsonb),
    'categories', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'slug', c.slug, 'description', c.description) order by c.sort_order)
      from public.categories c where c.content_type = 'article'), '[]'::jsonb)
  );
end;
$$;

-- Notícias descartadas: guarda só o endereço, para não pagar a leitura de novo.
create or replace function public.blog_robot_skip(p_secret text, p_items jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_blog_robot(p_secret);
  insert into public.blog_suggestions (source_url, source_title, source_name, source_published_at, result, note)
  select x ->> 'url', left(x ->> 'title', 300), left(x ->> 'source', 120), nullif(x ->> 'published_at', '')::timestamptz, 'ignorado', left(x ->> 'note', 500)
  from jsonb_array_elements(p_items) x
  on conflict (source_url) do nothing;
end;
$$;

-- Grava um artigo. O limite do dia e a publicação automática são decididos aqui,
-- com o que está salvo no banco, e não pelo que o robô pede.
create or replace function public.blog_robot_save(p_secret text, p_source jsonb, p_data jsonb, p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg public.blog_robot_settings;
  v_slug text := p_data ->> 'slug';
  v_try text := v_slug;
  v_n integer := 1;
  v_id uuid;
  v_publish boolean;
begin
  perform public.assert_blog_robot(p_secret);
  perform pg_advisory_xact_lock(hashtext('blog_robot'));
  select * into cfg from public.blog_robot_settings where id;
  if public.blog_robot_created_today() >= cfg.daily_limit then
    return jsonb_build_object('saved', false, 'reason', 'limite');
  end if;
  if exists (select 1 from public.blog_suggestions s where s.source_url = p_source ->> 'url') then
    return jsonb_build_object('saved', false, 'reason', 'repetida');
  end if;
  while exists (select 1 from public.articles a where a.slug = v_try) loop
    v_n := v_n + 1;
    v_try := left(v_slug, 150) || '-' || v_n;
  end loop;

  insert into public.articles (title, slug, status) values (p_data ->> 'title', v_try, 'draft') returning id into v_id;
  perform public.apply_content_data('article', v_id, jsonb_set(p_data, '{slug}', to_jsonb(v_try)));
  perform public.log_revision('article', v_id, 'create', 'Escrito pelo robô do blog');

  -- Com aviso (número que não está na fonte, trecho parecido demais) o artigo
  -- espera uma pessoa, mesmo com a publicação automática ligada.
  v_publish := cfg.auto_publish and p_note is null;
  if v_publish then
    update public.articles set status = 'published', published_at = now() where id = v_id;
    perform public.log_revision('article', v_id, 'publish', 'Publicado automaticamente pelo robô do blog');
  end if;

  insert into public.blog_suggestions (source_url, source_title, source_name, source_published_at, article_id, result, note)
  values (p_source ->> 'url', left(p_source ->> 'title', 300), left(p_source ->> 'source', 120),
          nullif(p_source ->> 'published_at', '')::timestamptz, v_id, 'sugerido', left(p_note, 500));
  return jsonb_build_object('saved', true, 'published', v_publish);
end;
$$;

create or replace function public.blog_robot_finish(p_secret text, p_run_id bigint, p_result jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_blog_robot(p_secret);
  update public.blog_robot_runs set
    finished_at = now(),
    found = coalesce((p_result ->> 'found')::integer, 0),
    created = coalesce((p_result ->> 'created')::integer, 0),
    published = coalesce((p_result ->> 'published')::integer, 0),
    message = left(p_result ->> 'message', 500),
    failed = coalesce((p_result ->> 'failed')::boolean, false),
    input_tokens = coalesce((p_result ->> 'input_tokens')::integer, 0),
    output_tokens = coalesce((p_result ->> 'output_tokens')::integer, 0)
  where id = p_run_id and finished_at is null;
end;
$$;

revoke execute on function
  public.save_blog_robot(boolean, boolean, integer, text),
  public.approve_suggestion(uuid),
  public.deny_suggestion(uuid),
  public.blog_robot_connected(text),
  public.assert_blog_robot(text),
  public.blog_robot_created_today(),
  public.blog_robot_start(text, text),
  public.blog_robot_skip(text, jsonb),
  public.blog_robot_save(text, jsonb, jsonb, text),
  public.blog_robot_finish(text, bigint, jsonb)
from public, anon, authenticated;
grant execute on function
  public.save_blog_robot(boolean, boolean, integer, text),
  public.approve_suggestion(uuid),
  public.deny_suggestion(uuid)
to authenticated;
grant execute on function
  public.blog_robot_connected(text),
  public.blog_robot_start(text, text),
  public.blog_robot_skip(text, jsonb),
  public.blog_robot_save(text, jsonb, jsonb, text),
  public.blog_robot_finish(text, bigint, jsonb)
to anon, authenticated;
