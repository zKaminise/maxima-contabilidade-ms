-- Onde uma imagem da biblioteca está sendo usada (capa ou dentro do texto).
-- Usada pelo painel antes de excluir uma mídia, para não quebrar páginas.
create or replace function public.media_usage(p_id uuid)
returns table (kind public.content_kind, id uuid, title text, status public.content_status)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  url text;
begin
  if not public.is_staff() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
  select m.public_url into url from public.media_assets m where m.id = p_id;
  if url is null then
    return;
  end if;
  return query
    select 'article'::public.content_kind, a.id, a.title, a.status
    from public.articles a
    where a.deleted_at is null
      and (a.cover_image_id = p_id or a.share_image_id = p_id or strpos(a.content_json::text, url) > 0)
    union all
    select 'glossary_term'::public.content_kind, t.id, t.term, t.status
    from public.glossary_terms t
    where t.deleted_at is null and strpos(t.content_json::text, url) > 0
    limit 50;
end;
$$;

revoke execute on function public.media_usage(uuid) from public, anon;
grant execute on function public.media_usage(uuid) to authenticated;
