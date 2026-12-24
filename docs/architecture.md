# Arquitetura

## Visão geral

```
Visitante ──► Vercel (Next.js 16) ──► Supabase (Postgres + Storage)
                 │  páginas públicas: HTML pré-renderizado + cache por tags
                 │  /admin: renderizado sob demanda, sessão em cookie
Equipe ─────► /admin ── Server Actions ── RLS com a sessão do usuário
```

- **Uma única aplicação Next.js** serve o site e o painel. Não há API própria além das Server Actions.
- **Supabase** guarda conteúdo, usuários, mídia e histórico. Todas as tabelas têm RLS. O site público lê com a chave
  publicável (papel `anon`); o painel escreve com a sessão do usuário logado (papel `authenticated` + função
  `is_staff()`/`is_admin()`).
- **A chave service role não é usada pelo app.** Só os scripts locais de migração a usam, a partir de `.env.local`.

## Renderização e cache

O projeto usa `cacheComponents` (Partial Prerendering) e `partialPrefetching`.

| Parte | Estratégia |
| --- | --- |
| Páginas institucionais | Estáticas; dados de `site_settings` em cache (`cacheLife('days')`, tag `site-settings`) |
| Blog e glossário | Consultas com `'use cache'` + `cacheTag` (`articles`, `glossary`, ...) e `cacheLife('hours')` |
| Busca e filtros (`?busca=`, `?letra=`, `?pagina=`) | Lidos dentro de `<Suspense>`; o resto da página continua pré-renderizado |
| `/admin/*` | Dinâmico (`export const instant = false`), cabeçalho `Cache-Control: private, no-store` no `proxy.ts` |

**Invalidação**: toda Server Action que grava chama `updateTag()` das tags afetadas. Publicar um artigo atualiza o
site em segundos. A exceção é o **agendamento**: um conteúdo com `published_at` no futuro aparece quando o cache
expirar depois desse horário (até 1 hora), porque não há tarefa agendada para invalidar no minuto exato.

**Slugs desconhecidos**: as páginas `/blog/[slug]` e `/glossario/[slug]` são streamadas; um slug inexistente mostra a
página 404 com `noindex`. O código HTTP pode chegar como 200 nesse streaming ("soft 404"); o `noindex` evita
indexação. Antes do 404, a página consulta a tabela `redirects` (troca de slug, termos sem conteúdo) e redireciona.

## Fluxo editorial

```
Novo (rascunho) ──salvar──► rascunho atualizado
      │
   publicar ──► publicado ──editar+salvar──► content_drafts (rascunho pendente; o site continua igual)
      │              │                         │
      │              │                  "Atualizar publicação" aplica o rascunho
      │              ├─ despublicar ─► rascunho
      │              └─ arquivar ─────► arquivado ─► "voltar para rascunho"
   agendar (publicado com published_at futuro)
```

- **Rascunho separado do publicado**: conteúdo nunca publicado é editado direto na linha; conteúdo publicado recebe
  as edições em `content_drafts` até alguém clicar em "Atualizar publicação" (ou descartar).
- **Concorrência otimista**: cada gravação envia a `version` esperada. Se outra aba ou pessoa salvou antes, o banco
  responde `40001` e o editor mostra "Conflito de edição" com opção de recarregar. Nada é sobrescrito em silêncio.
- **Versões**: publicar, atualizar, despublicar, arquivar, restaurar e importar gravam um snapshot completo em
  `content_revisions` (as 25 mais recentes por conteúdo). Restaurar copia o snapshot para a versão de trabalho, sem
  publicar.
- **Salvamento automático** 3 s depois da última alteração, `Ctrl+S` para salvar na hora e aviso ao fechar a aba com
  alterações não salvas.
- **Troca de slug** de conteúdo já publicado cria um redirecionamento 308 automático (gatilho `register_slug_redirect`).
- **Revisão técnica**: campos `last_reviewed_at`, `next_review_at`, `reviewed_by`, `review_notes`, `review_pending`.
  A tela "Revisões" lista o que está marcado ou vencido. Toda página de artigo e termo mostra a data de publicação,
  a data da última revisão (quando informada) e um aviso de que regras e prazos mudam.
- **Exclusão** é lógica (`deleted_at`) e só para administradores; o histórico permanece no banco.

## Robô do blog (Sugestões)

```
Vercel Schedules (7h, 12h, 17h) ─┐
botão "Buscar notícias agora" ───┴► runRobot ► lê 5 fontes ► IA escolhe ► IA escreve ► conferência ► banco
                                                                          rascunho (padrão) ou publicado ◄┘
```

- **Fontes** (`sources.ts`): Receita Federal, Comitê Gestor do IBS, Agência Sebrae, Agência Brasil (economia) e
  Conselho Federal de Contabilidade. Notícias de até 5 dias. Ficaram de fora sites cujos termos ou `robots.txt` não
  permitem esse uso (contadores.cnt.br, Portal Contábeis, Câmara dos Deputados).
- **IA** (`ai.ts`): Claude Haiku 5.5, uma chamada para dar nota a até 40 notícias, uma para juntar
  as que contam o mesmo fato (um artigo por fato, contando os já publicados) e, por artigo, uma para escrever e outra
  para conferir os fatos contra a notícia.
- **Conferência** (`article.ts`): número que não está na notícia, 18 palavras seguidas iguais às dela (fora
  nomes oficiais e valores), lista faltando depois de dois-pontos e menção a "a notícia" e erros de fato
  apontados pela segunda leitura da IA. A IA tem uma
  segunda chance; se o problema continuar, o artigo espera uma pessoa mesmo no modo automático. A conferência não
  garante que o texto está certo: ela só pega esses erros.
- **Capa** (`src/lib/content/covers.ts`, `robot/covers.ts`): a IA copia o código de uma das 41 fotos do site. Código
  desconhecido ou foto já usada nos últimos artigos cai na escolha por palavras do título. As fotos entram em
  `media_assets` (bucket `site`) quando a equipe salva as regras ou busca notícias; sem isso, o artigo vai sem
  `cover_image_id` e `lib/data/content.ts` escolhe a capa na leitura, como em qualquer artigo sem capa.
- **Fonte citada**: o último parágrafo de cada artigo leva à notícia original.
- No plano Hobby da Vercel a busca pode atrasar até 15 minutos.

## Conteúdo rico

- O editor (Tiptap 3, só extensões open-source) grava JSON. Antes de gravar, `sanitizeDoc()` aplica uma lista de
  permissões de nós, marcas e atributos: links só `http(s)`, `mailto`, `tel`, internos e âncoras; imagens só `https` ou
  caminhos locais; nenhum atributo `style`, `on*` ou HTML bruto.
- O site renderiza o JSON com `<RichText>` (componentes React), sem `dangerouslySetInnerHTML`. O único HTML injetado é
  o JSON-LD, com `<`, `>` e `&` escapados.
- `content_text` (texto puro) alimenta a busca em português (`tsvector` + `unaccent`) e o tempo de leitura.

## Autenticação

- Login por e-mail e senha (Supabase Auth). **Cadastro público desativado** no Supabase. No máximo 2 contas
  (gatilho `enforce_account_limit`), criadas no painel do Supabase já com a senha e liberadas em `/admin/usuarios`.
  Sem convite, recuperação ou troca de senha pelo site.
- `proxy.ts` renova a sessão e manda quem não está logado para `/admin/login?next=...`.
- Cada página do painel chama `requireStaff()`/`requireAdmin()` (que validam a sessão com o servidor de Auth e o
  perfil ativo). Logado sem papel → `forbidden()` (página 403 própria).
- Cada Server Action chama `assertStaff()` de novo. O RLS é a última barreira.

## Imagens

Envio no navegador: a imagem é redimensionada (até 1920 px) e convertida para WebP com `canvas`, depois gravada no
bucket público `media` (limite de 5 MB, só tipos de imagem) e registrada em `media_assets` com texto alternativo
obrigatório. O site usa `next/image` com AVIF/WebP.

## Decisões e alternativas descartadas

| Decisão | Motivo |
| --- | --- |
| JSON do Tiptap em vez de HTML | Permite sanitizar por lista de permissões e renderizar sem HTML bruto |
| Server Actions em vez de API REST | Menos superfície exposta; validação Zod no servidor; RLS como segunda barreira |
| Funções Postgres para o fluxo editorial | Versão, rascunho, snapshot e redirecionamento acontecem numa transação só |
| Sem formulário de contato | Evita guardar dados pessoais (LGPD); o contato é por WhatsApp, telefone e e-mail |
| Sem analytics nem cookies de terceiros | Nenhum banner de consentimento necessário; pode ser adicionado depois com aprovação |
| Haiku 5.5 no robô do blog | O mais barato da Anthropic, escolhido pelo dono do projeto; o modelo é uma constante em `ai.ts` |
| Sem mapa embutido | Evita cookies e scripts de terceiros; o endereço leva ao Google Maps em nova aba |
| Fotos e marca no repositório | Imagens institucionais raramente mudam e ficam otimizadas no build |
