# Publicação (Vercel + Supabase)

> Nada aqui altera o site atual. A troca de domínio (DNS) só acontece com aprovação explícita da cliente, depois da
> validação completa em um endereço de testes. A hospedagem antiga continua no ar até lá.

## 1. Supabase

1. Projeto `maxima-contabilidade-ms` já criado (plano gratuito, `sa-east-1`) com todas as migrações aplicadas.
2. **Authentication › Sign In / Providers**: desligar "Allow new users to sign up". Manter só e-mail.
3. **Authentication › URL Configuration**:
   - Site URL: o domínio final (ex.: `https://maximacontabilidadems.com.br`) ou, antes da troca, o domínio da Vercel.
   - Redirect URLs: `https://<domínio>/auth/confirm`, `https://<projeto>.vercel.app/auth/confirm` e
     `http://localhost:3000/auth/confirm`.
4. **Authentication › Policies/Passwords**: mínimo de 12 caracteres, exigir letras e números.
5. **SMTP próprio** (**Authentication › Emails › SMTP Settings**). O envio padrão do Supabase só entrega para os
   e-mails dos membros da equipe do projeto no Supabase (os demais recebem "Email address not authorized") e tem
   limite baixo por hora. Para o convite e a recuperação de senha chegarem à cliente, configure um serviço de envio
   (Resend, Brevo ou Gmail com senha de app, por exemplo). Decisão e eventual custo ficam com a cliente. Enviar em
   nome do domínio dela exige registros de DNS, que só entram com aprovação.
6. **Authentication › Email Templates** (Invite user e Reset password), editável só com SMTP próprio: trocar o link
   por `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type={{ .Type }}&next=/admin/conta` e traduzir o
   texto para português. É opcional: o site também aceita o link padrão. O convite padrão volta para a página
   inicial e segue por `/auth/callback`. A recuperação pedida em `/admin/recuperar-senha` chega a `/auth/confirm`
   com `code` e só vale no mesmo navegador em que foi pedida.

## 2. Primeiro administrador

Antes, conclua os passos 2, 3 e 5 da seção 1 (o 6 é opcional). Sem SMTP próprio, o convite só chega se o e-mail for
de um membro da equipe do projeto no Supabase.

1. Em **Authentication › Users › Add user › Send invitation**, convide o e-mail da pessoa responsável. Precisa ser uma
   caixa de e-mail real e da própria cliente: convite e recuperação de senha chegam por ela, e quem controla esse
   e-mail consegue trocar a senha do painel.
2. **Antes de a pessoa abrir o convite**, no **SQL Editor**, rode uma única vez:
   ```sql
   select public.bootstrap_first_admin('email-da-pessoa@dominio.com.br');
   ```
   O convite já cria a conta, então a função encontra o e-mail.
3. A pessoa abre o convite, cai em `/admin/conta` e cria a própria senha. O painel exige 12 caracteres ou mais e
   recusa senhas óbvias (nome da empresa, "senha", "admin", 123456, o próprio e-mail).
4. Os demais usuários são convidados do mesmo jeito e liberados em `/admin/usuarios`, sem SQL, também antes de abrirem
   o convite (passo a passo em `docs/admin-user-guide.md`).

Evite **Add user › Create new user** com senha digitada no Supabase: a senha não passa pelas regras do painel e
precisaria ser repassada à pessoa.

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
