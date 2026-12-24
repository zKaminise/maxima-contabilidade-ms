-- Contador de acessos do site: só totais por dia. Não guarda IP, cookie, navegador nem
-- qualquer identificação de quem visitou.
--   visita   -> detail = de onde a pessoa veio (google, instagram, direto...)
--   pagina   -> detail = página aberta
--   whatsapp -> detail = página em que clicaram no WhatsApp
--   telefone -> detail = página em que clicaram no telefone
create table public.site_visits_daily (
  day date not null,
  kind text not null check (kind in ('visita', 'pagina', 'whatsapp', 'telefone')),
  detail text not null check (char_length(detail) between 1 and 200),
  total integer not null default 0 check (total >= 0),
  primary key (day, kind, detail)
);

alter table public.site_visits_daily enable row level security;
revoke all on public.site_visits_daily from anon, authenticated;
grant select on public.site_visits_daily to authenticated;
create policy "Equipe lê os acessos" on public.site_visits_daily
  for select to authenticated using ((select public.is_staff()));

-- Único caminho de escrita. Soma 1 no total do dia.
create or replace function public.track_visit(p_kind text, p_detail text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := (now() at time zone 'America/Campo_Grande')::date;
  v_detail text := left(coalesce(p_detail, ''), 200);
begin
  if p_kind is null or p_kind not in ('visita', 'pagina', 'whatsapp', 'telefone') then
    return;
  end if;
  if (p_kind = 'visita' and v_detail !~ '^[a-z]{1,20}$')
    or (p_kind <> 'visita' and v_detail !~ '^/[a-z0-9/_-]*$') then
    return;
  end if;
  -- Trava contra endereços inventados enchendo a tabela: há menos de 1.400 páginas no site.
  if not exists (select 1 from public.site_visits_daily d where d.day = v_day and d.kind = p_kind and d.detail = v_detail)
    and (select count(*) from public.site_visits_daily d where d.day = v_day and d.kind = p_kind) >= 2000 then
    return;
  end if;
  insert into public.site_visits_daily as d (day, kind, detail, total)
  values (v_day, p_kind, v_detail, 1)
  on conflict (day, kind, detail) do update set total = d.total + 1;
end;
$$;
revoke execute on function public.track_visit(text, text) from public;
grant execute on function public.track_visit(text, text) to anon, authenticated;

-- Resumo para o painel. Roda com as permissões de quem chama: a RLS acima decide.
create or replace function public.site_visits_summary(p_days integer)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with rows as (
    select d.day, d.kind, d.detail, d.total
    from public.site_visits_daily d
    where d.day > (now() at time zone 'America/Campo_Grande')::date - least(greatest(p_days, 1), 366)
  ),
  ranked as (
    select r.kind, r.detail, sum(r.total)::integer as total,
      row_number() over (partition by r.kind order by sum(r.total) desc, r.detail) as pos
    from rows r group by r.kind, r.detail
  )
  select jsonb_build_object(
    'totals', coalesce((select jsonb_object_agg(t.kind, t.total) from (select r.kind, sum(r.total)::integer as total from rows r group by r.kind) t), '{}'::jsonb),
    'days', coalesce((select jsonb_agg(jsonb_build_object('day', t.day, 'visita', t.visita, 'whatsapp', t.whatsapp) order by t.day)
      from (select r.day,
              coalesce(sum(r.total) filter (where r.kind = 'visita'), 0)::integer as visita,
              coalesce(sum(r.total) filter (where r.kind = 'whatsapp'), 0)::integer as whatsapp
            from rows r group by r.day) t), '[]'::jsonb),
    'top', coalesce((select jsonb_agg(jsonb_build_object('kind', k.kind, 'detail', k.detail, 'total', k.total) order by k.kind, k.pos) from ranked k where k.pos <= 10), '[]'::jsonb)
  );
$$;
revoke execute on function public.site_visits_summary(integer) from public, anon;
grant execute on function public.site_visits_summary(integer) to authenticated;
