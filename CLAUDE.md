@AGENTS.md

# Máxima Contabilidade MS: guia para agentes e desenvolvedores

Site institucional e CMS da Máxima Assessoria Contábil (Campo Grande, MS).
Next.js 16 (App Router, Cache Components) + React 19 + TypeScript estrito + Tailwind 4 + Supabase.

## Antes de mexer

- Leia `node_modules/next/dist/docs/` antes de usar APIs do Next: esta versão difere do que você conhece
  (`proxy.ts` no lugar de middleware, `'use cache'`, `cacheTag`/`updateTag`, `instant`, `forbidden()`).
- Visual: siga `DESIGN.md` (tokens, tipografia Archivo, banners com foto do tema; sem treliça ou estampas; o painel `/admin` mantém o visual próprio).
- Arquitetura e decisões: `docs/architecture.md`. Banco: `docs/database.md`. Segurança: `docs/security.md`.

## Comandos

```bash
npm run dev            # http://localhost:3000
npm run check          # lint + typecheck + testes unitários
npm run build          # build de produção (rode antes do E2E)
npm run test:e2e       # Playwright + axe (usa o Chrome instalado localmente)
npm run migrate:import # simulação da importação do conteúdo legado (não grava nada)
```

## Regras do projeto

- **Nunca invente dados** da cliente (números, clientes, depoimentos, autores, datas, prêmios). Se faltar, registre em
  `docs/client-validation.md`.
- **Segredos**: nada de `.env*` (exceto `.env.example`), chaves, senhas ou dumps no Git. O repositório é público.
  A `SUPABASE_SERVICE_ROLE_KEY` só existe em `.env.local` para os scripts de `scripts/migration/`; o app não a lê.
- **Painel**: toda escrita passa por Server Actions com `assertStaff()` e pelo RLS do Supabase com a sessão do
  usuário. Não use service role no app.
- **Conteúdo rico**: JSON do Tiptap, sempre passado por `sanitizeDoc()` antes de gravar e renderizado por
  `<RichText>` sem `dangerouslySetInnerHTML`.
- **Dados públicos**: funções com `'use cache'` + `cacheTag` usando `publicDb()` (anônimo, sem cookies). Ao gravar,
  invalide com `updateTag(TAGS.x)`.
- **Rotas dinâmicas públicas**: acesso a `params`/`searchParams` dentro de `<Suspense>`.
- **Páginas do painel**: `export const instant = false`.
- **Contas**: no máximo 2 (gatilho no banco), criadas no Supabase. Sem cadastro, convite, recuperação ou troca de
  senha pelo site; não recriar essas telas sem pedido da cliente.
- **Acessibilidade** WCAG 2.2 AA: um H1 por página, rótulos em todos os campos, foco visível, alvo de toque ≥ 44 px.
  O E2E roda axe em todas as páginas públicas.
- **Commits**: Conventional Commits em português (`feat(admin): ...`, `fix(site): ...`). Sem force push.
- **IA**: autorizada em 24/12/2026 só para o robô do blog (`src/lib/robot/`, tela Sugestões), que cria artigos novos a
  partir de notícias. A IA não altera artigos, termos do glossário nem outros textos que já existem. Limite por dia,
  publicação automática e estado do artigo são decididos no banco, nunca pela IA. Não troque o modelo nem acrescente
  fontes sem pedido (as fontes foram conferidas quanto a robots.txt e termos de uso: `docs/architecture.md`).

## Mapa rápido

| Caminho | O que é |
| --- | --- |
| `src/app/(site)/` | Páginas públicas |
| `src/app/admin/(auth)/` | Login |
| `src/app/admin/(painel)/` | CMS (dashboard, blog, sugestões, glossário, revisões, categorias, links, configurações, usuários, conta) |
| `src/app/admin/(painel)/_content/` | Editor compartilhado de artigos e termos + Server Actions editoriais |
| `src/components/editor/` | Editor Tiptap (extensões, barra de ferramentas) |
| `src/lib/content/` | Sanitização, schemas Zod, utilitários de texto |
| `src/lib/data/` | Consultas públicas em cache |
| `src/lib/robot/` | Robô do blog: fontes, conferência do texto, chamadas à IA e a busca (`run.ts`) |
| `src/app/api/robo-do-blog/` | Função privada chamada pelo agendador da Vercel (`vercel.json`) |
| `src/proxy.ts` | Renova a sessão e protege `/admin` |
| `supabase/migrations/` | Esquema, RLS, funções e seed (aplicados em ordem) |
| `scripts/migration/` | Coleta, extração e importação do site anterior |
| `tests/unit`, `tests/e2e` | Vitest e Playwright |
