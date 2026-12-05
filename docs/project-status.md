# Situação do projeto

Atualizado em 5/12/2026.

## Pronto

- **Site público** completo: início, sobre, serviços, especialidades (4), blog com categorias e busca, glossário A–Z
  com busca e filtro por letra, páginas de artigo e de termo, links úteis e CRCs, perguntas frequentes, contato,
  política de privacidade, 404 e 403 próprias.
- **SEO**: metadados por página, `canonical`, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD (AccountingService,
  BreadcrumbList, FAQPage, BlogPosting, DefinedTerm, Service), redirecionamentos de todas as URLs antigas.
- **Painel `/admin`**: login em português sem cadastro público, recuperação de senha, visão geral, blog, glossário,
  editor Tiptap com salvamento automático, pré-visualização, rascunho separado do publicado, agendamento, histórico de
  versões com restauração, conflito de edição, revisão técnica, mídia, categorias, links úteis, configurações, perguntas
  frequentes, usuários e conta.
- **Banco** Supabase com RLS, grants por coluna, funções editoriais transacionais e seed base.
- **Migração**: scripts de coleta, extração e importação idempotente; simulação sem erros.
- **Qualidade**: lint, tipos e 41 testes unitários; 56 testes E2E com axe sem violações; build de produção.
- **Documentação** completa em `docs/`.

## Pendente (depende da equipe ou da cliente)

| Item | Responsável | Como |
| --- | --- | --- |
| Importar o conteúdo (7 artigos, 1.248 termos, 346 links) | Equipe técnica | Colocar `SUPABASE_SERVICE_ROLE_KEY` em `.env.local` e rodar `npm run migrate:import:apply` (`docs/content-migration.md`) |
| Criar o primeiro administrador | Equipe técnica | Convite no Supabase + `bootstrap_first_admin` (`docs/deployment.md`) |
| Configurar Auth no Supabase hospedado (cadastro desligado, URLs, modelos de e-mail, senha mínima) | Equipe técnica | `docs/deployment.md`, passo 1 |
| Testar o painel com usuário real | Equipe técnica | Roteiro em `docs/testing-report.md` |
| Deploy na Vercel | Equipe técnica | `docs/deployment.md`, passo 4 |
| Validar textos, dados e imagens | Cliente | `docs/client-validation.md` |
| Revisar os 248 termos e 7 artigos marcados | Cliente (contador responsável) | Tela "Revisões" do painel |
| Apontar o domínio | Cliente aprova, equipe executa | `docs/deployment.md`, passo 5 |

## Riscos e limitações conhecidas

- **Plano gratuito do Supabase**: projetos sem uso por 7 dias são pausados, e não há backup diário baixável. Fazer
  cópia manual mensal (`docs/backup-and-restore.md`) ou avaliar o plano Pro.
- **E-mails do Supabase** têm limite baixo de envio sem SMTP próprio (afeta convites e recuperação de senha).
- **Agendamento** tem precisão de até 1 hora (expiração do cache).
- **Slug inexistente** responde com página 404 e `noindex`, mas o status HTTP pode ser 200 por causa do streaming.
- **Conteúdo legado** não teve revisão técnica; textos com anos, alíquotas e prazos podem estar desatualizados.

## Próximos passos sugeridos

1. Importar o conteúdo e rodar o E2E de novo com as páginas cheias.
2. Testar o painel com o primeiro administrador.
3. Deploy em Preview na Vercel e validação com a cliente.
4. Revisão técnica dos termos mais acessados (priorizar pelos dados do Google Search Console do site atual).
5. Troca de domínio após aprovação.
