# Máxima Contabilidade MS

Novo site institucional da **Máxima Assessoria Contábil** (Campo Grande, MS), com blog, glossário contábil A–Z
e painel administrativo próprio para a equipe publicar e revisar conteúdo.

- **Site público**: página inicial, sobre, serviços, especialidades (profissionais da saúde, contabilidade rural,
  terceiro setor, micro e pequenas empresas), blog, glossário A–Z com busca, links úteis e CRCs, perguntas
  frequentes, contato e política de privacidade.
- **Painel (`/admin`)**: editor de texto no estilo Word com salvamento automático, pré-visualização, rascunhos
  separados da versão publicada, agendamento, histórico de versões com restauração, fila de revisão técnica,
  envio de imagens direto no editor, categorias, links úteis, perguntas frequentes, configurações e usuários.
- **Migração**: scripts idempotentes que trazem os 7 artigos e os 1.248 termos do site anterior, com relatório e
  redirecionamentos das URLs antigas.

## Tecnologias

Next.js 16 (App Router, Cache Components), React 19, TypeScript estrito, Tailwind CSS 4, Supabase (Postgres, Auth,
Storage, RLS), Tiptap 3, Zod, Vitest, Playwright + axe. Hospedagem prevista: Vercel.

## Como rodar

Requisitos: Node.js 22+, um projeto Supabase com as migrações de `supabase/migrations/` aplicadas.

```bash
npm install
cp .env.example .env.local   # preencha URL e chave publicável do Supabase
npm run dev                  # http://localhost:3000
```

| Comando | Para quê |
| --- | --- |
| `npm run check` | Lint, verificação de tipos e testes unitários |
| `npm run build && npm run test:e2e` | Build de produção e testes de ponta a ponta com acessibilidade |
| `npm run migrate:import` | Simula a importação do conteúdo legado (não grava) |
| `npm run migrate:import:apply` | Importa de verdade (exige `SUPABASE_SERVICE_ROLE_KEY` em `.env.local`) |

## Documentação

| Documento | Conteúdo |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | Regras do projeto para quem for alterar o código |
| [DESIGN.md](DESIGN.md) | Identidade visual, tokens, tipografia e componentes |
| [docs/architecture.md](docs/architecture.md) | Arquitetura, cache, fluxo editorial e decisões |
| [docs/current-site-audit.md](docs/current-site-audit.md) | Auditoria do site anterior |
| [docs/content-migration.md](docs/content-migration.md) | Passo a passo e números da migração |
| [docs/database.md](docs/database.md) | Tabelas, funções e políticas do Supabase |
| [docs/security.md](docs/security.md) | Modelo de segurança e LGPD |
| [docs/deployment.md](docs/deployment.md) | Publicação na Vercel, domínio e primeiro administrador |
| [docs/backup-and-restore.md](docs/backup-and-restore.md) | Cópias de segurança e restauração |
| [docs/image-assets.md](docs/image-assets.md) | Origem e tratamento das imagens |
| [docs/admin-user-guide.md](docs/admin-user-guide.md) | Manual do painel para a equipe (linguagem simples) |
| [docs/client-validation.md](docs/client-validation.md) | Pontos que a cliente precisa confirmar |
| [docs/testing-report.md](docs/testing-report.md) | O que foi testado e os resultados |
| [docs/project-status.md](docs/project-status.md) | Situação atual e próximos passos |
| [docs/legacy-url-mapping.csv](docs/legacy-url-mapping.csv) | De/para de todas as URLs antigas |
| [docs/content-inventory.csv](docs/content-inventory.csv) | Inventário do conteúdo migrado |

## Licença e conteúdo

Código mantido pela KMZ Studio para a Máxima Assessoria Contábil. Textos, marca e fotos pertencem à cliente e não
podem ser reutilizados sem autorização.
