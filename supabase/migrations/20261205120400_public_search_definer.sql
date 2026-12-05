-- As funções de busca leem colunas internas (search_document, content_text)
-- que o papel anon não pode ler diretamente. Elas passam a rodar como
-- SECURITY DEFINER: filtram somente conteúdo publicado e devolvem apenas
-- colunas públicas, então não ampliam o que um visitante pode ver.
alter function public.search_glossary(text, text, uuid, integer, integer) security definer;
alter function public.glossary_letter_counts() security definer;
alter function public.search_articles(text, uuid, uuid, integer, integer) security definer;

revoke execute on function public.search_glossary(text, text, uuid, integer, integer) from public;
revoke execute on function public.glossary_letter_counts() from public;
revoke execute on function public.search_articles(text, uuid, uuid, integer, integer) from public;
grant execute on function public.search_glossary(text, text, uuid, integer, integer) to anon, authenticated;
grant execute on function public.glossary_letter_counts() to anon, authenticated;
grant execute on function public.search_articles(text, uuid, uuid, integer, integer) to anon, authenticated;
