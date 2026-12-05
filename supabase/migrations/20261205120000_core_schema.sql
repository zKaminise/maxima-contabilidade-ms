-- =============================================================================
-- Máxima Contabilidade MS — esquema principal
-- Conteúdo (blog + glossário), mídia, revisões, configurações, links úteis,
-- FAQ, redirecionamentos e auditoria. Toda escrita passa por RLS.
-- =============================================================================

create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('admin', 'editor');
create type public.content_status as enum ('draft', 'published', 'archived');
create type public.content_kind as enum ('article', 'glossary_term');

-- ---------------------------------------------------------------------------
-- Funções utilitárias
-- ---------------------------------------------------------------------------

-- unaccent() não é IMMUTABLE; este wrapper permite uso em colunas geradas/índices.
create or replace function public.normalize_text(value text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(value, '')));
$$;

create or replace function public.text_array_join(value text[])
returns text
language sql
immutable
parallel safe
set search_path = ''
as $f$
  select coalesce(array_to_string(value, ' '), '');
$f$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Perfis e papéis
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  role public.app_role,               -- null = sem acesso ao painel
  active boolean not null default true,
  avatar_url text check (avatar_url is null or avatar_url ~ '^https://'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.profiles.role is 'Papel administrativo. NULL significa que o usuário não acessa o painel.';

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Papel do usuário autenticado (somente se ativo). SECURITY DEFINER evita recursão de RLS.
create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p
  where p.id = (select auth.uid()) and p.active
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() in ('admin', 'editor'), false)
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() = 'admin', false)
$$;

-- Cria o perfil (sem papel) quando um usuário é criado no Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Impede elevação de privilégio: somente administradores alteram papel/ativo,
-- e ninguém altera o próprio papel.
create or replace function public.guard_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.role is distinct from old.role or new.active is distinct from old.active) then
    -- Operações de manutenção (SQL editor / service role) não têm auth.uid().
    if (select auth.uid()) is null then
      return new;
    end if;
    if not public.is_admin() then
      raise exception 'Somente administradores podem alterar papéis de acesso.' using errcode = '42501';
    end if;
    if new.id = (select auth.uid()) then
      raise exception 'Você não pode alterar o seu próprio papel de acesso.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_guard_privileges before update on public.profiles
  for each row execute function public.guard_profile_privileges();

-- ---------------------------------------------------------------------------
-- Categorias e tags
-- ---------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  content_type public.content_kind not null,
  name text not null check (char_length(name) between 1 and 80),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text check (char_length(description) <= 500),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_type, slug)
);
create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Biblioteca de mídia
-- ---------------------------------------------------------------------------
create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'media',
  storage_path text not null,
  public_url text not null,
  file_name text not null,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif')),
  file_size integer not null check (file_size > 0),
  width integer check (width > 0),
  height integer check (height > 0),
  alt_text text not null default '' check (char_length(alt_text) <= 300),
  caption text check (char_length(caption) <= 500),
  source text check (char_length(source) <= 300),
  license text check (char_length(license) <= 300),
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bucket, storage_path)
);
create index media_assets_created_at_idx on public.media_assets (created_at desc);
create index media_assets_search_idx on public.media_assets using gin (public.normalize_text(file_name || ' ' || alt_text) extensions.gin_trgm_ops);
create trigger media_assets_updated_at before update on public.media_assets
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Artigos do blog
-- ---------------------------------------------------------------------------
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  subtitle text check (char_length(subtitle) <= 300),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 160),
  excerpt text not null default '' check (char_length(excerpt) <= 600),
  content_json jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  content_text text not null default '',
  reading_minutes integer not null default 1 check (reading_minutes between 1 and 240),
  author_id uuid references public.profiles (id) on delete set null,
  author_name text check (char_length(author_name) <= 120),
  category_id uuid references public.categories (id) on delete set null,
  cover_image_id uuid references public.media_assets (id) on delete set null,
  cover_alt text check (char_length(cover_alt) <= 300),
  share_image_id uuid references public.media_assets (id) on delete set null,
  status public.content_status not null default 'draft',
  featured boolean not null default false,
  published_at timestamptz,
  original_published_at timestamptz,
  last_reviewed_at date,
  next_review_at date,
  reviewed_by text check (char_length(reviewed_by) <= 120),
  review_notes text check (char_length(review_notes) <= 2000),
  review_pending boolean not null default false,
  seo_title text check (char_length(seo_title) <= 70),
  seo_description text check (char_length(seo_description) <= 170),
  original_url text,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  deleted_at timestamptz,
  search_document tsvector generated always as (
    setweight(to_tsvector('portuguese', public.normalize_text(title)), 'A') ||
    setweight(to_tsvector('portuguese', public.normalize_text(coalesce(subtitle, '') || ' ' || excerpt)), 'B') ||
    setweight(to_tsvector('portuguese', public.normalize_text(left(content_text, 200000))), 'D')
  ) stored,
  constraint articles_published_requires_date check (status <> 'published' or published_at is not null)
);
create index articles_public_idx on public.articles (published_at desc) where status = 'published' and deleted_at is null;
create index articles_category_idx on public.articles (category_id);
create index articles_status_idx on public.articles (status, updated_at desc);
create index articles_review_idx on public.articles (next_review_at) where deleted_at is null;
create index articles_search_idx on public.articles using gin (search_document);
create index articles_title_trgm_idx on public.articles using gin (public.normalize_text(title) extensions.gin_trgm_ops);
create trigger articles_updated_at before update on public.articles
  for each row execute function public.set_updated_at();

create table public.article_tags (
  article_id uuid not null references public.articles (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (article_id, tag_id)
);
create index article_tags_tag_idx on public.article_tags (tag_id);

-- ---------------------------------------------------------------------------
-- Glossário
-- ---------------------------------------------------------------------------
create table public.glossary_terms (
  id uuid primary key default gen_random_uuid(),
  term text not null check (char_length(term) between 1 and 160),
  title text not null check (char_length(title) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 160),
  alphabet_letter text not null check (alphabet_letter ~ '^([A-Z]|#)$'),
  short_definition text not null default '' check (char_length(short_definition) <= 600),
  content_json jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  content_text text not null default '',
  reading_minutes integer not null default 1 check (reading_minutes between 1 and 240),
  category_id uuid references public.categories (id) on delete set null,
  synonyms text[] not null default '{}',
  keywords text[] not null default '{}',
  status public.content_status not null default 'draft',
  featured boolean not null default false,
  original_published_at timestamptz,
  published_at timestamptz,
  last_reviewed_at date,
  next_review_at date,
  reviewed_by text check (char_length(reviewed_by) <= 120),
  review_notes text check (char_length(review_notes) <= 2000),
  review_pending boolean not null default false,
  seo_title text check (char_length(seo_title) <= 70),
  seo_description text check (char_length(seo_description) <= 170),
  original_url text,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  deleted_at timestamptz,
  term_normalized text generated always as (public.normalize_text(term)) stored,
  search_document tsvector generated always as (
    setweight(to_tsvector('portuguese', public.normalize_text(term || ' ' || public.text_array_join(synonyms))), 'A') ||
    setweight(to_tsvector('portuguese', public.normalize_text(title || ' ' || public.text_array_join(keywords))), 'B') ||
    setweight(to_tsvector('portuguese', public.normalize_text(short_definition)), 'C') ||
    setweight(to_tsvector('portuguese', public.normalize_text(left(content_text, 200000))), 'D')
  ) stored,
  constraint glossary_published_requires_date check (status <> 'published' or published_at is not null)
);
create index glossary_public_letter_idx on public.glossary_terms (alphabet_letter, term_normalized) where status = 'published' and deleted_at is null;
create index glossary_status_idx on public.glossary_terms (status, updated_at desc);
create index glossary_category_idx on public.glossary_terms (category_id);
create index glossary_review_idx on public.glossary_terms (next_review_at) where deleted_at is null;
create index glossary_search_idx on public.glossary_terms using gin (search_document);
create index glossary_term_trgm_idx on public.glossary_terms using gin (term_normalized extensions.gin_trgm_ops);
create trigger glossary_terms_updated_at before update on public.glossary_terms
  for each row execute function public.set_updated_at();

create table public.glossary_related_terms (
  term_id uuid not null references public.glossary_terms (id) on delete cascade,
  related_term_id uuid not null references public.glossary_terms (id) on delete cascade,
  primary key (term_id, related_term_id),
  check (term_id <> related_term_id)
);
create index glossary_related_reverse_idx on public.glossary_related_terms (related_term_id);

create table public.article_glossary_relations (
  article_id uuid not null references public.articles (id) on delete cascade,
  term_id uuid not null references public.glossary_terms (id) on delete cascade,
  primary key (article_id, term_id)
);
create index article_glossary_term_idx on public.article_glossary_relations (term_id);

-- ---------------------------------------------------------------------------
-- Referências, rascunhos e revisões (FKs explícitas — sem polimorfismo solto)
-- ---------------------------------------------------------------------------
create table public.content_references (
  id uuid primary key default gen_random_uuid(),
  article_id uuid references public.articles (id) on delete cascade,
  term_id uuid references public.glossary_terms (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  url text check (url is null or url ~ '^https?://'),
  institution text check (char_length(institution) <= 200),
  accessed_at date,
  published_at date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  check (num_nonnulls(article_id, term_id) = 1)
);
create index content_references_article_idx on public.content_references (article_id, sort_order);
create index content_references_term_idx on public.content_references (term_id, sort_order);

-- Cópia de trabalho de um conteúdo publicado (alterações ainda não publicadas).
create table public.content_drafts (
  id uuid primary key default gen_random_uuid(),
  article_id uuid unique references public.articles (id) on delete cascade,
  term_id uuid unique references public.glossary_terms (id) on delete cascade,
  data jsonb not null,
  base_version integer not null,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now(),
  check (num_nonnulls(article_id, term_id) = 1)
);

create table public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  article_id uuid references public.articles (id) on delete cascade,
  term_id uuid references public.glossary_terms (id) on delete cascade,
  version integer not null,
  action text not null check (action in ('create', 'publish', 'update', 'unpublish', 'archive', 'restore', 'import')),
  status public.content_status not null,
  snapshot jsonb not null,
  note text check (char_length(note) <= 500),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (num_nonnulls(article_id, term_id) = 1)
);
create index content_revisions_article_idx on public.content_revisions (article_id, created_at desc);
create index content_revisions_term_idx on public.content_revisions (term_id, created_at desc);

-- Limita o histórico a 25 versões por conteúdo (plano gratuito: 500 MB de banco).
create or replace function public.trim_content_revisions()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.article_id is not null then
    delete from public.content_revisions
    where article_id = new.article_id and id not in (
      select id from public.content_revisions where article_id = new.article_id order by created_at desc limit 25
    );
  else
    delete from public.content_revisions
    where term_id = new.term_id and id not in (
      select id from public.content_revisions where term_id = new.term_id order by created_at desc limit 25
    );
  end if;
  return null;
end;
$$;
create trigger content_revisions_trim after insert on public.content_revisions
  for each row execute function public.trim_content_revisions();

-- ---------------------------------------------------------------------------
-- Redirecionamentos (URLs legadas e slugs alterados)
-- ---------------------------------------------------------------------------
create table public.redirects (
  id uuid primary key default gen_random_uuid(),
  source_path text not null unique check (source_path ~ '^/[^?#]*$'),
  destination_path text not null check (destination_path ~ '^/[^#]*$'),
  status_code integer not null default 308 check (status_code in (301, 302, 307, 308)),
  active boolean not null default true,
  origin text not null default 'manual' check (origin in ('manual', 'slug-change', 'legacy')),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (source_path <> destination_path)
);

-- Ao alterar o slug de um conteúdo publicado, registra o redirecionamento e
-- reaponta redirecionamentos antigos para evitar cadeias.
create or replace function public.register_slug_redirect()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  prefix text := case tg_table_name when 'articles' then '/blog/' else '/glossario/' end;
  old_path text;
  new_path text;
begin
  if new.slug is distinct from old.slug and old.published_at is not null then
    old_path := prefix || old.slug;
    new_path := prefix || new.slug;
    delete from public.redirects where source_path = new_path;
    update public.redirects set destination_path = new_path where destination_path = old_path;
    insert into public.redirects (source_path, destination_path, status_code, origin, created_by)
    values (old_path, new_path, 308, 'slug-change', (select auth.uid()))
    on conflict (source_path) do update set destination_path = excluded.destination_path, active = true;
  end if;
  return new;
end;
$$;
create trigger articles_slug_redirect after update of slug on public.articles
  for each row execute function public.register_slug_redirect();
create trigger glossary_slug_redirect after update of slug on public.glossary_terms
  for each row execute function public.register_slug_redirect();

-- ---------------------------------------------------------------------------
-- Configurações, links úteis, FAQ e auditoria
-- ---------------------------------------------------------------------------
create table public.site_settings (
  key text primary key check (key ~ '^[a-z0-9_.]+$'),
  value jsonb not null,
  is_public boolean not null default true,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

create table public.useful_links (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('links-uteis', 'certidoes', 'conselhos')),
  group_name text not null check (char_length(group_name) between 1 and 120),
  title text not null check (char_length(title) between 1 and 200),
  url text not null check (url ~ '^https?://'),
  description text check (char_length(description) <= 300),
  uf text check (uf ~ '^[A-Z]{2}$'),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (section, group_name, url)
);
create index useful_links_public_idx on public.useful_links (section, group_name, sort_order) where active;
create trigger useful_links_updated_at before update on public.useful_links
  for each row execute function public.set_updated_at();

create table public.faq_items (
  id uuid primary key default gen_random_uuid(),
  context text not null default 'geral' check (context ~ '^[a-z0-9-]+$'),
  question text not null check (char_length(question) between 5 and 300),
  answer text not null check (char_length(answer) between 5 and 3000),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index faq_items_public_idx on public.faq_items (context, sort_order) where active;
create trigger faq_items_updated_at before update on public.faq_items
  for each row execute function public.set_updated_at();

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (char_length(action) <= 80),
  entity_type text not null check (char_length(entity_type) <= 40),
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

-- Mantém no máximo 5.000 registros de auditoria.
create or replace function public.trim_audit_logs()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.id % 200) = 0 then
    delete from public.audit_logs where id <= new.id - 5000;
  end if;
  return null;
end;
$$;
create trigger audit_logs_trim after insert on public.audit_logs
  for each row execute function public.trim_audit_logs();
