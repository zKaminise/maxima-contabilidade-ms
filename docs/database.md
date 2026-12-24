# Banco de dados (Supabase)

Projeto Supabase gratuito `maxima-contabilidade-ms`, região São Paulo (`sa-east-1`), exclusivo desta cliente.
As migrações ficam em `supabase/migrations/` e devem ser aplicadas em ordem:

| Arquivo | Conteúdo |
| --- | --- |
| `20261205120000_core_schema.sql` | Extensões, tipos, tabelas, índices, busca em português, gatilhos |
| `20261205120100_security_policies.sql` | RLS de todas as tabelas, grants por coluna, bucket `media` |
| `20261205120200_content_functions.sql` | Funções do fluxo editorial, busca pública, usuários, primeiro admin |
| `20261205120300_seed_base_content.sql` | Categorias, configurações do site e perguntas frequentes iniciais |
| `20261205120400_public_search_definer.sql` | Funções de busca pública como `SECURITY DEFINER` |
| `20261205120500_media_usage.sql` | Função que informa onde uma imagem é usada |
| `20261208120000_harden_redirect_destination.sql` | Destino de redirecionamento só pode ser caminho do próprio site (sem `//` nem barra invertida) |
| `20261208130000_limit_two_accounts.sql` | Gatilho em `auth.users` que recusa uma terceira conta |
| `20261224120000_site_visits.sql` | Contador de acessos: totais por dia, sem dado de visitante |

Para aplicar em outro projeto: `npx supabase link --project-ref <ref>` e `npx supabase db push`, ou cole os arquivos
em ordem no SQL Editor.

## Tabelas

| Tabela | Para quê | Leitura pública |
| --- | --- | --- |
| `profiles` | Nome, papel (`admin`/`editor`/nulo) e se está ativo. Criado por gatilho a cada novo usuário | Não |
| `articles` | Artigos do blog | Publicados, colunas públicas |
| `glossary_terms` | Termos do glossário | Publicados, colunas públicas |
| `categories`, `tags`, `article_tags` | Organização do blog | Sim |
| `glossary_related_terms`, `article_glossary_relations` | Relações entre conteúdos | Quando ambos publicados |
| `content_references` | Fontes oficiais consultadas | De conteúdo publicado |
| `content_drafts` | Rascunho pendente de conteúdo publicado (um por conteúdo) | Não |
| `content_revisions` | Snapshots das versões (25 mais recentes por conteúdo) | Não |
| `media_assets` | Biblioteca de imagens (arquivo no bucket `media`) | Sim |
| `redirects` | Redirecionamentos (troca de slug, legado, manual) | Ativos |
| `site_settings` | Contato, endereço, horário, empresa, institucional, equipe (JSON) | `is_public` |
| `useful_links` | Links úteis, certidões e CRCs | Ativos |
| `faq_items` | Perguntas frequentes por contexto | Ativas |
| `audit_logs` | Registro de ações (últimas 5.000) | Não (só admin) |

**Grants por coluna**: o papel `anon` não lê `content_text`, `search_document`, `review_notes`, `created_by` e outras
colunas internas, mesmo em linhas publicadas. Por isso as consultas públicas listam colunas explicitamente.

## Funções

| Função | Quem chama | O que faz |
| --- | --- | --- |
| `create_content(kind, data)` | Equipe | Cria rascunho e registra a versão inicial |
| `save_content(kind, id, data, expected_version)` | Equipe | Salva; em conteúdo publicado grava em `content_drafts` |
| `publish_content(kind, id, data, expected_version, publish_at)` | Equipe | Publica, atualiza publicação ou agenda |
| `set_content_status(kind, id, status, expected_version)` | Equipe | Despublica (rascunho) ou arquiva |
| `discard_content_draft(kind, id)` | Equipe | Descarta o rascunho pendente |
| `restore_content_revision(revision_id)` | Equipe | Copia uma versão antiga para a versão de trabalho |
| `soft_delete_content(kind, id)` | Admin | Exclusão lógica |
| `media_usage(id)` | Equipe | Conteúdos que usam uma imagem |
| `admin_list_users()` | Admin | Lista perfis com e-mail e último acesso |
| `bootstrap_first_admin(email)` | SQL Editor | Promove o primeiro administrador (só funciona se não houver nenhum) |
| `enforce_account_limit()` | Gatilho | Recusa a criação de uma terceira conta em `auth.users` |
| `search_articles`, `search_glossary`, `glossary_letter_counts` | Público | Busca e contagens (`SECURITY DEFINER`, só retornam publicados) |

Funções internas (`apply_content_data`, `lock_content`, `log_revision`, `content_snapshot`, gatilhos) não podem ser
chamadas por `anon`.

Todas as funções usam `set search_path = ''` e nomes qualificados.

## Contador de acessos

`site_visits_daily` guarda só totais por dia, tipo (`visita`, `pagina`, `whatsapp`, `telefone`) e página ou origem. O
navegador avisa `/api/contar`, que ignora robôs, a equipe logada e tudo que não for produção, e chama `track_visit`.
O painel lê `site_visits_summary` em `/admin/acessos`. Sem a migração, o site funciona e a tela avisa que falta ligar.
`track_visit` é pública (o visitante não tem login): os números servem para acompanhar, não para auditar.

## Marcação "pode excluir"

Não há coluna própria: é `review_pending = true` com `review_notes` começando por `PODE EXCLUIR`
(`src/lib/content/review.ts`).

## Erros que o painel traduz

| Código | Significado | Mensagem no painel |
| --- | --- | --- |
| `40001` | Versão desatualizada (outra aba salvou) | "Este conteúdo foi alterado em outra aba..." |
| `23505` | Slug duplicado | "Já existe outro conteúdo com este endereço" |
| `23514` | Violação de `check` | "Algum campo está fora do formato permitido" |
| `42501` | Sem permissão | "Você não tem permissão para fazer isso" |
| `P0002` | Não encontrado | "Conteúdo não encontrado" |

## Tipos TypeScript

`src/types/database.ts` é uma versão condensada dos tipos gerados. Depois de uma migração nova, gere os tipos
completos (`npx supabase gen types typescript --project-id <ref> --schema public`) e atualize o arquivo.
