# Relatório de testes

Execução em 5/12/2026, Windows 11, Node.js 22, Chrome instalado (Playwright `channel: chrome`).

## Resumo

| Verificação | Comando | Resultado |
| --- | --- | --- |
| Lint (ESLint + regras do React Compiler) | `npm run lint` | 0 erros, 0 avisos |
| Tipos (TypeScript estrito) | `npm run typecheck` | 0 erros |
| Testes unitários (Vitest) | `npm run test` | 41 de 41 passaram (6 arquivos) |
| Build de produção | `npm run build` | Sucesso; 1.287 páginas geradas (com o conteúdo importado) |
| Testes de ponta a ponta (Playwright, desktop + celular) | `npm run test:e2e` | 66 passaram, 4 ignorados (2 do fluxo logado, sem usuário de teste; 2 testes só de celular, que não rodam no desktop) |
| Acessibilidade automática (axe, WCAG 2.0/2.1/2.2 A e AA) | dentro do E2E | 0 violações nas 14 páginas públicas, numa página de artigo e numa de termo, nas duas larguras |

## Testes unitários

| Arquivo | O que cobre |
| --- | --- |
| `tests/unit/sanitize.test.ts` | Bloqueio de `javascript:`, `data:`, URLs `//`, nós desconhecidos, atributos `on*`/`style`, imagens sem https |
| `tests/unit/text.test.ts` | Slugs, termo canônico a partir de perguntas, letra do glossário, normalização da busca |
| `tests/unit/analysis.test.ts` | Texto puro, contagem de palavras, tempo de leitura, sumário com ids únicos, resumo |
| `tests/unit/schemas.test.ts` | Validação dos formulários do editor e requisitos para publicar |
| `tests/unit/html-to-doc.test.ts` | Conversão do HTML legado (títulos, listas, tabelas, remoção de scripts, reescrita de links) |
| `tests/unit/params.test.ts` | Leitura segura de parâmetros de URL e paginação |

## Testes de ponta a ponta

`tests/e2e/public.spec.ts`
- 14 páginas públicas: status 200, um único H1, título com a marca, `canonical` e axe sem violações.
- Link "pular para o conteúdo" é o primeiro foco.
- 404 personalizada com `noindex`.
- Busca do glossário funciona com JavaScript desligado.
- Botões de WhatsApp abrem em nova aba com mensagem pronta.
- Menu do celular abre e fecha com o teclado (Esc).
- Sem rolagem horizontal no celular (início, glossário, blog, contato).

`tests/e2e/seo-security.spec.ts`
- `robots.txt` bloqueia `/admin`; `sitemap.xml` lista as páginas e não lista o painel.
- Cabeçalhos de segurança (CSP, nosniff, DENY, Referrer-Policy, sem `X-Powered-By`).
- `/admin` exige login e envia `noindex`; não existe rota de cadastro.
- Redirecionamentos 308 das URLs antigas (`/home`, `/bio`, `/pagina-de-glossario`, `/alfabeto/a`,
  `/crcs-estaduais`, post antigo na raiz).
- JSON-LD `AccountingService` na página inicial.

`tests/e2e/content.spec.ts` (com o conteúdo importado; ignorado se o banco estiver vazio)
- Página de termo: um H1, `canonical` próprio, JSON-LD `DefinedTerm`, axe sem violações.
- Página de artigo: um H1, `canonical` próprio, JSON-LD `BlogPosting`, axe sem violações.
- Busca do glossário encontra termos; `sitemap.xml` lista artigos e termos.

`tests/e2e/admin.spec.ts`
- Tela de login em português, sem link de cadastro; login inválido mostra erro genérico.
- O destino pós-login (`next`) vai junto com o formulário.
- **Ignorado nesta execução**: criar, salvar e arquivar um artigo. Exige `E2E_ADMIN_EMAIL` e `E2E_ADMIN_PASSWORD` de
  um usuário de teste em um projeto Supabase de testes. Por regra do projeto, nenhuma conta com senha foi criada
  automaticamente.

## Correções feitas a partir dos testes

- Meta `robots` duplicada na página 404 (o Next.js já adiciona `noindex`): removida a declaração própria.
- **Login apagava o que foi digitado**: a tela mostrava um formulário provisório e o trocava por outro quando os
  parâmetros da URL chegavam. Quem começava a digitar cedo (comum no celular) perdia o e-mail e a senha. Agora o
  formulário é um só; o aviso de link expirado e o destino `next` são lidos à parte.
- Regras do React Compiler no editor: leitura de `ref` durante a renderização, `setState` dentro de efeitos e chamada
  recursiva do salvamento automático foram reescritas.

## O que não foi coberto automaticamente

- **Painel com usuário real**: o código compila, tipa e passa no lint, e as rotas redirecionam para o login, mas o uso
  completo (salvamento automático, conflito de versão, agendamento, restauração, envio de imagens) precisa ser testado
  manualmente depois de criar o primeiro administrador. Roteiro sugerido abaixo.
- **Leitores de tela**: o axe cobre regras automáticas; recomenda-se um teste manual com NVDA (Windows) ou VoiceOver
  (iPhone) nas páginas de termo e no editor.
- **Lighthouse/Core Web Vitals em produção**: medir no domínio da Vercel após o deploy.

## Roteiro manual do painel (depois do primeiro administrador)

1. Entrar; abrir **Visão geral**.
2. Criar artigo, escrever, esperar "Salvo às…"; recarregar e conferir que nada se perdeu.
3. Abrir o mesmo artigo em duas abas, salvar nas duas: a segunda deve mostrar "Conflito de edição".
4. Pré-visualizar no modo celular; publicar; ver no site.
5. Editar o publicado: o site não muda até **Atualizar publicação**; testar **descartar**.
6. Agendar para daqui a 5 minutos e conferir em até 1 hora.
7. **Versões › Restaurar** uma versão antiga.
8. Enviar imagem sem texto alternativo (deve recusar) e com texto (deve aceitar); usar como capa; tentar excluir
   (deve recusar por estar em uso).
9. Trocar o slug de um artigo publicado: o endereço antigo deve redirecionar.
10. Com um usuário **editor**: Configurações e Usuários não aparecem; excluir não aparece.
