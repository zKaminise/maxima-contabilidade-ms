# Segurança e LGPD

## Princípios

1. **Menor privilégio**: o site lê com a chave publicável; o painel escreve com a sessão de quem está logado. A chave
   service role não está no app nem na Vercel.
2. **Defesa em camadas**: `proxy.ts` → `requireStaff()` na página → `assertStaff()` na Server Action → RLS no banco.
3. **Nada de segredo no Git**: `.gitignore` bloqueia `.env*` (exceto `.env.example`), dumps, backups, cache da
   migração e relatórios. O repositório é público.
4. **Coletar o mínimo de dados pessoais**: o site não tem formulários, analytics nem cookies de terceiros.

## Autenticação e contas

- Supabase Auth com e-mail e senha. **Cadastro público desativado** (`enable_signup = false`; no projeto hospedado,
  em Authentication › Sign In / Providers, "Allow new users to sign up" desligado).
- Senha mínima de 12 caracteres com letras e números, validada no painel e configurada no Supabase. Recomenda-se
  ativar "Leaked password protection" no Supabase (plano Pro).
- Login com mensagens genéricas (não revela se o e-mail existe); recuperação de senha com resposta neutra.
- Links de convite/recuperação passam por `/auth/confirm` (verificação do token no servidor) e levam à tela "Minha
  conta" para definir a senha.
- Papéis: `editor` (conteúdo) e `admin` (conteúdo + exclusão + configurações + usuários). Ninguém altera o próprio
  papel (gatilho `guard_profile_privileges`). Perfis bloqueados (`active = false`) recebem 403.
- Não existem senhas fixas no código. O primeiro administrador é definido com `bootstrap_first_admin()` no SQL Editor.

## Autorização (RLS)

Todas as tabelas de `public` têm RLS ativado. Resumo:

- **Visitantes**: só leem conteúdo publicado (`status = 'published'`, `published_at <= now()`, sem `deleted_at`), e só
  as colunas liberadas por grant.
- **Equipe** (`is_staff()`): lê tudo e escreve conteúdo, mídia, categorias, links e perguntas.
- **Admin** (`is_admin()`): também exclui conteúdo e categorias, altera `site_settings`, redirecionamentos e usuários,
  e lê `audit_logs`.
- **Storage** (bucket `media`): leitura pública dos arquivos; listar, enviar, alterar e remover só para a equipe.
  Limite de 5 MB e apenas tipos de imagem.

### Avisos conhecidos do Supabase Advisor

O advisor aponta funções `SECURITY DEFINER` executáveis por `anon`/`authenticated`. São intencionais:

- `search_articles`, `search_glossary`, `glossary_letter_counts`: precisam ler `search_document`, que o `anon` não
  lê por grant; retornam apenas conteúdo publicado e campos públicos.
- `is_staff`, `is_admin`, funções editoriais: verificam o papel no início e usam `search_path` vazio.

## Conteúdo e XSS

- Conteúdo rico é JSON sanitizado por lista de permissões (`src/lib/content/sanitize.ts`) no servidor, antes de
  gravar, e renderizado por componentes React. Testes cobrem `javascript:`, `data:`, URLs `//`, atributos `on*` e
  `style`.
- Links externos abrem com `rel="noopener noreferrer"`.
- JSON-LD é serializado com escape de `<`, `>` e `&`.

## Cabeçalhos HTTP

Definidos em `next.config.ts` para todas as rotas: `Content-Security-Policy` (somente o próprio domínio e o Supabase;
`frame-ancestors 'none'`; `object-src 'none'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` e `Cross-Origin-Opener-Policy`. `X-Powered-By`
desativado. O painel recebe `X-Robots-Tag: noindex` e `Cache-Control: private, no-store`.

A CSP usa `'unsafe-inline'` em scripts porque as páginas são pré-renderizadas (sem nonce por requisição). Não há
scripts de terceiros. Se algum for adicionado, revisar a CSP.

## LGPD

- **Dados de visitantes**: o site não coleta. Não há formulário, cookies de rastreamento, pixel ou analytics. O
  contato acontece em canais da própria empresa (WhatsApp, telefone, e-mail), fora do site.
- **Dados da equipe**: nome, e-mail, papel e registros de ação, guardados no Supabase (Brasil, `sa-east-1`).
- **Cookies**: apenas os de sessão do painel, para quem faz login (estritamente necessários).
- **Fotos da equipe**: publicadas porque já estavam no site anterior; confirmar autorização de uso de imagem
  (`docs/client-validation.md`).
- A política de privacidade (`/politica-de-privacidade`) descreve isso. O encarregado (DPO) precisa ser indicado
  pela cliente.

## Checklist antes de publicar

- [ ] `.env.local` fora do Git (`git check-ignore .env.local`).
- [ ] Na Vercel, só `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `NEXT_PUBLIC_SITE_URL`.
- [ ] Cadastro público desligado no Supabase.
- [ ] URL do site e `/auth/confirm` nas URLs de redirecionamento do Supabase Auth.
- [ ] Modelos de e-mail do Supabase apontando para `/auth/confirm` (ver `docs/deployment.md`).
- [ ] Primeiro administrador criado; demais pessoas como `editor`.
- [ ] Advisor de segurança do Supabase revisado.
