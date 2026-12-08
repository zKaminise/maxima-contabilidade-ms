-- O painel tem no máximo duas contas: a do responsável técnico e a da cliente.
-- Uma terceira é recusada pelo banco, venha de onde vier (painel do Supabase, API de
-- administração ou cadastro público religado por engano). Para trocar uma conta,
-- exclua a antiga antes de criar a nova.
create or replace function public.enforce_account_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Serializa criações simultâneas para a contagem não ser burlada.
  perform pg_advisory_xact_lock(hashtext('public.enforce_account_limit'));
  if (select count(*) from auth.users) >= 2 then
    raise exception 'O painel aceita no máximo 2 contas. Exclua uma conta antes de criar outra.';
  end if;
  return new;
end;
$$;

revoke execute on function public.enforce_account_limit() from public, anon, authenticated;

drop trigger if exists enforce_account_limit on auth.users;
create trigger enforce_account_limit
  before insert on auth.users
  for each row execute function public.enforce_account_limit();
