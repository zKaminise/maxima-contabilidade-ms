-- Destinos de redirecionamento só podem ser caminhos do próprio site.
-- O navegador lê '//outro.com' e '/<barra invertida>outro.com' como outro domínio
-- (redirecionamento aberto). O site também confere isso em findRedirect().
alter table public.redirects drop constraint redirects_destination_path_check;
alter table public.redirects add constraint redirects_destination_path_check
  check (
    destination_path ~ '^/[^#]*$'
    and destination_path !~ '^/[/\\]'
    and destination_path !~ '[[:cntrl:]]'
  );
