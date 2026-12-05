-- =============================================================================
-- Row Level Security, privilégios por coluna e Storage
-- Visitantes: apenas conteúdo publicado e configurações públicas.
-- Equipe (admin/editor): leitura e escrita de conteúdo. Admin: usuários,
-- configurações, redirecionamentos e exclusões definitivas.
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.media_assets enable row level security;
alter table public.articles enable row level security;
alter table public.article_tags enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.glossary_related_terms enable row level security;
alter table public.article_glossary_relations enable row level security;
alter table public.content_references enable row level security;
alter table public.content_drafts enable row level security;
alter table public.content_revisions enable row level security;
alter table public.redirects enable row level security;
alter table public.site_settings enable row level security;
alter table public.useful_links enable row level security;
alter table public.faq_items enable row level security;
alter table public.audit_logs enable row level security;

-- Visibilidade pública de conteúdo -----------------------------------------
create or replace function public.content_is_public(p_status public.content_status, p_deleted_at timestamptz, p_published_at timestamptz)
returns boolean language sql stable set search_path = '' as $$
  select p_status = 'published' and p_deleted_at is null and p_published_at <= now()
$$;

-- profiles ------------------------------------------------------------------
create policy "Perfil próprio ou admin pode ler" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "Usuário atualiza o próprio perfil; admin atualiza qualquer um" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

-- categories / tags ---------------------------------------------------------
create policy "Categorias são públicas" on public.categories for select to anon, authenticated using (true);
create policy "Equipe gerencia categorias" on public.categories for insert to authenticated with check ((select public.is_staff()));
create policy "Equipe edita categorias" on public.categories for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Admin remove categorias" on public.categories for delete to authenticated using ((select public.is_admin()));

create policy "Tags são públicas" on public.tags for select to anon, authenticated using (true);
create policy "Equipe cria tags" on public.tags for insert to authenticated with check ((select public.is_staff()));
create policy "Equipe edita tags" on public.tags for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Admin remove tags" on public.tags for delete to authenticated using ((select public.is_admin()));

-- media_assets --------------------------------------------------------------
create policy "Mídias são públicas" on public.media_assets for select to anon, authenticated using (true);
create policy "Equipe envia mídias" on public.media_assets for insert to authenticated with check ((select public.is_staff()));
create policy "Equipe edita mídias" on public.media_assets for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Equipe remove mídias" on public.media_assets for delete to authenticated using ((select public.is_staff()));

-- articles ------------------------------------------------------------------
create policy "Artigos publicados são públicos; equipe vê todos" on public.articles
  for select to anon, authenticated
  using (public.content_is_public(status, deleted_at, published_at) or (select public.is_staff()));
create policy "Equipe cria artigos" on public.articles
  for insert to authenticated with check ((select public.is_staff()));
create policy "Equipe edita artigos" on public.articles
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Admin exclui artigos" on public.articles
  for delete to authenticated using ((select public.is_admin()));

create policy "Tags de artigos públicos são públicas" on public.article_tags
  for select to anon, authenticated
  using ((select public.is_staff()) or exists (select 1 from public.articles a where a.id = article_id and public.content_is_public(a.status, a.deleted_at, a.published_at)));
create policy "Equipe gerencia tags de artigos" on public.article_tags
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- glossary_terms ------------------------------------------------------------
create policy "Termos publicados são públicos; equipe vê todos" on public.glossary_terms
  for select to anon, authenticated
  using (public.content_is_public(status, deleted_at, published_at) or (select public.is_staff()));
create policy "Equipe cria termos" on public.glossary_terms
  for insert to authenticated with check ((select public.is_staff()));
create policy "Equipe edita termos" on public.glossary_terms
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Admin exclui termos" on public.glossary_terms
  for delete to authenticated using ((select public.is_admin()));

create policy "Relações entre termos públicos" on public.glossary_related_terms
  for select to anon, authenticated using (true);
create policy "Equipe gerencia relações entre termos" on public.glossary_related_terms
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Relações artigo-termo públicas" on public.article_glossary_relations
  for select to anon, authenticated using (true);
create policy "Equipe gerencia relações artigo-termo" on public.article_glossary_relations
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- content_references --------------------------------------------------------
create policy "Referências de conteúdo público" on public.content_references
  for select to anon, authenticated
  using (
    (select public.is_staff())
    or exists (select 1 from public.articles a where a.id = article_id and public.content_is_public(a.status, a.deleted_at, a.published_at))
    or exists (select 1 from public.glossary_terms t where t.id = term_id and public.content_is_public(t.status, t.deleted_at, t.published_at))
  );
create policy "Equipe gerencia referências" on public.content_references
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- Rascunhos e revisões: somente equipe -------------------------------------
create policy "Equipe acessa rascunhos" on public.content_drafts
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Equipe lê revisões" on public.content_revisions
  for select to authenticated using ((select public.is_staff()));
create policy "Equipe registra revisões" on public.content_revisions
  for insert to authenticated with check ((select public.is_staff()));

-- redirects -----------------------------------------------------------------
create policy "Redirecionamentos ativos são públicos" on public.redirects
  for select to anon, authenticated using (active or (select public.is_staff()));
create policy "Admin gerencia redirecionamentos" on public.redirects
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- site_settings -------------------------------------------------------------
create policy "Configurações públicas" on public.site_settings
  for select to anon, authenticated using (is_public or (select public.is_staff()));
create policy "Admin gerencia configurações" on public.site_settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- useful_links / faq --------------------------------------------------------
create policy "Links ativos são públicos" on public.useful_links
  for select to anon, authenticated using (active or (select public.is_staff()));
create policy "Equipe gerencia links" on public.useful_links
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Perguntas ativas são públicas" on public.faq_items
  for select to anon, authenticated using (active or (select public.is_staff()));
create policy "Equipe gerencia perguntas" on public.faq_items
  for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- audit_logs ----------------------------------------------------------------
create policy "Admin lê auditoria" on public.audit_logs
  for select to authenticated using ((select public.is_admin()));
create policy "Equipe registra auditoria em nome próprio" on public.audit_logs
  for insert to authenticated with check ((select public.is_staff()) and actor_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Privilégios por coluna: visitantes não leem campos internos
-- ---------------------------------------------------------------------------
revoke select on public.articles from anon;
grant select (
  id, title, subtitle, slug, excerpt, content_json, reading_minutes, author_name, category_id,
  cover_image_id, cover_alt, share_image_id, status, featured, published_at, original_published_at,
  last_reviewed_at, next_review_at, reviewed_by, seo_title, seo_description, updated_at, deleted_at
) on public.articles to anon;

revoke select on public.glossary_terms from anon;
grant select (
  id, term, title, slug, alphabet_letter, short_definition, content_json, reading_minutes, category_id,
  synonyms, keywords, status, featured, original_published_at, published_at, last_reviewed_at,
  next_review_at, reviewed_by, seo_title, seo_description, updated_at, deleted_at, term_normalized
) on public.glossary_terms to anon;

revoke all on public.content_drafts, public.content_revisions, public.audit_logs, public.profiles from anon;
revoke insert, update, delete on all tables in schema public from anon;

-- ---------------------------------------------------------------------------
-- Storage: bucket público de imagens com escrita restrita à equipe
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "Equipe lista mídias" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select public.is_staff()));
create policy "Equipe envia arquivos de mídia" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select public.is_staff()));
create policy "Equipe atualiza arquivos de mídia" on storage.objects
  for update to authenticated using (bucket_id = 'media' and (select public.is_staff())) with check (bucket_id = 'media' and (select public.is_staff()));
create policy "Equipe remove arquivos de mídia" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select public.is_staff()));
