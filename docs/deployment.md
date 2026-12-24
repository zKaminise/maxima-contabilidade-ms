# Publicação (Vercel + Supabase)

> Nada aqui altera o site atual. A troca de domínio (DNS) só acontece com aprovação explícita da cliente, depois da
> validação completa em um endereço de testes. A hospedagem antiga continua no ar até lá.

## 1. Supabase

1. Projeto `maxima-contabilidade-ms` já criado (plano gratuito, `sa-east-1`) com todas as migrações aplicadas.
2. **Authentication › Sign In / Providers**: desligar "Allow new users to sign up". Manter só e-mail.
3. **Authentication › URL Configuration**: Site URL com o domínio final (ex.: `https://maximacontabilidadems.com.br`)
   ou, antes da troca, o domínio da Vercel. Não é preciso nenhuma Redirect URL: o site não usa links por e-mail.
4. **Authentication › Policies/Passwords**: mínimo de 12 caracteres, exigir letras e números.
5. **E-mail**: o site não envia e-mails (não há convite, recuperação nem troca de senha), então não é preciso SMTP
   próprio nem editar os modelos de e-mail.

## 2. Contas do painel

O painel aceita **no máximo 2 contas** (a do responsável técnico e a da cliente). O gatilho `enforce_account_limit`
recusa uma terceira. Quem cria as contas é o dono do projeto no Supabase, já com a senha definida.

1. Em **Authentication › Users › Add user › Create new user**, informe um e-mail real e uma senha forte, de
   preferência gerada por um gerenciador de senhas, com 16 caracteres ou mais. Marque **Auto Confirm User** e crie.
   Nenhum e-mail é enviado.
2. Primeira conta: no **SQL Editor**, rode uma única vez:
   ```sql
   select public.bootstrap_first_admin('email-da-conta@dominio.com.br');
   ```
3. Segunda conta: crie do mesmo jeito, entre no painel com a primeira e, em `/admin/usuarios`, escolha o papel
   **Administrador**.
4. Entregue a senha à pessoa por um canal seguro (pessoalmente ou por gerenciador de senhas), nunca por e-mail ou
   mensagem que fique salva.

Troca de senha e troca de conta: `docs/admin-user-guide.md`, seção "Usuários".

## 3. Conteúdo

Siga `docs/content-migration.md` para importar artigos, termos, imagens, links e redirecionamentos (uma vez).

## 4. Vercel

1. Importar o repositório do GitHub (framework detectado: Next.js). Plano Hobby é suficiente para começar; avaliar Pro
   se a cliente exigir uso comercial formal conforme os termos da Vercel.
2. Variáveis de ambiente (Production e Preview):

   | Variável | Valor |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave publicável (`sb_publishable_...`) |
   | `NEXT_PUBLIC_SITE_URL` | URL pública final, sem barra no fim |
   | `ANTHROPIC_API_KEY` | Chave da IA (só Production, marcada como sensível). Opcional: sem ela, só o robô do blog para |

   **Não** cadastrar `SUPABASE_SERVICE_ROLE_KEY` na Vercel: o app não usa.

   Situação em 5/12/2026: projeto `maxima-contabilidade-ms` criado na Vercel, ligado ao `main` do GitHub (cada push
   publica), com as três variáveis acima e `NEXT_PUBLIC_SITE_URL=https://maxima-contabilidade-ms.vercel.app`.

   As funções rodam em São Paulo (`gru1`, definido em `vercel.json`), a mesma região do banco Supabase
   (`sa-east-1`). Em outra região, cada consulta ao banco atravessaria o continente.
3. Deploy. Conferir no endereço `*.vercel.app`:
   - páginas públicas, busca do glossário, um artigo e um termo;
   - **Indexação**: o Google só é liberado quando as duas condições valem: deploy de Production (`VERCEL_ENV`) **e**
     `NEXT_PUBLIC_SITE_URL` fora de `*.vercel.app`. Com o endereço temporário, `/robots.txt` bloqueia tudo e todas as
     páginas enviam `X-Robots-Tag: noindex, nofollow` (`src/lib/site/indexing.ts`). Assim a cópia na Vercel não
     compete com o site atual da cliente. No domínio final, `/robots.txt` libera o site e bloqueia só `/admin` e `/auth`;
   - login no painel, criar e publicar um rascunho de teste, depois arquivá-lo;
   - redirecionamentos antigos (`/bio`, `/alfabeto/a`, um post antigo na raiz).

### Chave da IA

1. Em <https://platform.claude.com>, **Billing**: colocar crédito (mínimo US$ 5) e definir um limite de gasto mensal.
2. **API keys › Create key**: nome `maxima-blog`, **Scope** no workspace **Default** (não na organização inteira) e
   expiração **Never**. Copiar a chave: ela aparece uma vez só.
3. Vercel › projeto › **Settings › Environment Variables**: criar `ANTHROPIC_API_KEY`, ambiente **Production**,
   **Sensitive**, e salvar.
4. **Deployments** › menu do último › **Redeploy** (a variável só vale em deploy novo).
5. No painel, **Sugestões**: conferir as regras e **Salvar regras** (isso conecta o robô). Depois, **Buscar notícias
   agora**.

A chave nunca vai para o Git, para o chat nem para variável `NEXT_PUBLIC_`.

## 5. Troca de domínio (somente com aprovação)

1. Validação da cliente concluída (`docs/client-validation.md`).
2. Na Vercel, adicionar o domínio e o `www` (redirecionar `www` para o domínio sem `www`, ou o inverso, conforme
   preferência da cliente).
3. Ajustar o DNS no provedor atual seguindo as instruções da Vercel (registro A/CNAME). Reduzir o TTL um dia antes.
4. Atualizar `NEXT_PUBLIC_SITE_URL` e a Site URL do Supabase para o domínio final e fazer novo deploy. **É essa
   troca que libera a indexação**; confira depois que `/robots.txt` não tem mais `Disallow: /`.
5. Enviar o novo `sitemap.xml` no Google Search Console e acompanhar erros 404 por algumas semanas.
6. Só desligar a hospedagem antiga depois de alguns dias sem problemas, mantendo uma cópia do site antigo.

## Reversão

- Código: na Vercel, "Promote to Production" de um deploy anterior.
- DNS: voltar os registros anteriores (por isso a hospedagem antiga não é desligada de imediato).
- Conteúdo: ver `docs/backup-and-restore.md`.
