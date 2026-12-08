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
- Senha mínima de 12 caracteres com letras e números, validada no painel e configurada no Supabase. O painel também
  recusa senhas óbvias: nome da empresa (inclusive com símbolos no lugar de letras, como "M@x1ma"), "senha", "admin",
  sequências de teclado e o próprio e-mail (`src/lib/auth/password.ts`). Recomenda-se ativar "Leaked password
  protection" no Supabase (plano Pro).
- Contas novas entram por convite do Supabase. O papel é dado antes de a pessoa abrir o convite (`docs/deployment.md`);
  senha digitada direto no Supabase não passa pelas regras do painel.
- Login com mensagens genéricas (não revela se o e-mail existe); recuperação de senha com resposta neutra.
- Links de convite/recuperação passam por `/auth/confirm` (verificação do token no servidor) ou, com os modelos
  padrão do Supabase, por `/auth/callback`: o token que vem depois do "#" sai da barra de endereço antes de tudo e é
  conferido no Supabase por `setSession`. Os dois levam à tela "Minha conta" para definir a senha.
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
- Caminhos internos (links e imagens do conteúdo, destinos de redirecionamento) são resolvidos como o navegador faria
  e só valem se continuarem no próprio domínio (`isSameOriginPath`). Isso bloqueia `//outro.com`, `/\outro.com` e
  variações com tabulação. A tabela `redirects` tem a mesma regra no banco.
- JSON-LD é serializado por `serializeJsonLd()`: `<`, `>`, `&`, U+2028 e U+2029 viram sequências `\uXXXX`, então
  nenhum texto do banco fecha a tag `<script>`. Testado em `tests/unit/security.test.ts`.

### Revisão de 8/12/2026

- **Corrigido:** o escape do JSON-LD não funcionava (trocava `<` por ele mesmo). Um título de artigo, termo ou
  configuração com `</script><script>…` executaria código nas páginas públicas. Agora escapa de fato, com teste.
- **Corrigido:** links internos como `/\outro.com` passavam pela checagem e levavam para outro domínio.
- **Corrigido:** destinos de redirecionamento aceitavam `//outro.com` (redirecionamento aberto, só por administrador).
- **Reforçado:** regras de senha contra senhas óbvias.
- **Conferido sem problemas:** RLS ativo em todas as tabelas, com escrita só para equipe/admin; bucket de mídia aceita
  só imagens (sem SVG), até 5 MB; todas as Server Actions chamam `assertStaff()`; login e recuperação não revelam se o
  e-mail existe; destino pós-login limitado a `/admin`; cabeçalhos HTTP; `npm audit` sem vulnerabilidades.
- **Ainda em aberto:** verificação em duas etapas (MFA) no painel; SMTP próprio no Supabase, sem o qual os e-mails
  só chegam à equipe do projeto (`docs/deployment.md`, seção 1).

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
- [ ] SMTP próprio configurado no Supabase (sem ele, convite e recuperação só chegam à equipe do projeto).
- [ ] Opcional, com SMTP próprio: modelos de e-mail apontando para `/auth/confirm` (ver `docs/deployment.md`).
- [ ] Primeiro administrador criado; demais pessoas como `editor`.
- [ ] Advisor de segurança do Supabase revisado.
