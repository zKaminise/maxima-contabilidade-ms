# Migração do conteúdo do site anterior

Os scripts trazem para o Supabase todo o conteúdo público do site atual (WordPress) sem alterar nada nele. Eles leem
apenas páginas e a API pública (`/wp-json`), como um visitante.

## Etapas

| Etapa | Comando | O que faz | Grava em |
| --- | --- | --- | --- |
| 1. Coleta | `npm run migrate:fetch` | Lê os sitemaps, baixa o HTML público e a API REST pública | `.migration-cache/` (fora do Git) |
| 2. Extração | `npm run migrate:extract` | Converte HTML em JSON do editor, define categorias, letras, slugs, alertas | `.migration-cache/normalized/` |
| 3. Simulação | `npm run migrate:import` | Valida tudo e mostra o plano, sem gravar | `.migration-cache/import-report-dry-run.json` |
| 4. Importação | `npm run migrate:import:apply` | Envia imagens e grava artigos, termos, links e redirecionamentos | Supabase |

Todas as etapas podem ser repetidas. A importação faz *upsert* pelo slug (conteúdo) ou pelo caminho do arquivo
(imagens) e **não altera registros já existentes** a menos que se use `--overwrite`. `--only=media,articles,...`
limita as etapas.

## Como rodar a importação (uma vez)

1. Em `.env.local` (nunca no Git), acrescente a chave secreta do projeto, em Supabase › Project Settings › API Keys:
   ```
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
2. Rode a simulação e confira o relatório (zero erros de validação):
   ```powershell
   npm run migrate:import
   ```
3. Importe:
   ```powershell
   npm run migrate:import:apply
   ```
4. Confira o relatório `.migration-cache/import-report-apply.json` (seção `verification` com as contagens no banco).
5. **Remova a chave** do `.env.local` e revogue-a no Supabase (Project Settings › API Keys) se não for rodar a
   importação de novo. Use uma chave secreta criada só para isso: revogá-la não afeta o site nem o painel.

A chave service role é usada só por este script, na máquina de quem roda. Ela nunca vai para a Vercel.

## Números (extração de 5/12/2026)

| Item | Encontrado | Convertido | Observação |
| --- | ---: | ---: | --- |
| URLs nos sitemaps | 1.293 | — | Todas mapeadas em `docs/legacy-url-mapping.csv` |
| Artigos do blog | 7 | 7 | Todos marcados para revisão editorial |
| Termos do glossário | 1.248 | 1.242 publicados + 6 rascunhos | Os 6 não tinham texto no site anterior |
| Imagens dos artigos | 7 | 7 | Convertidas para WebP (até 1600 px) |
| Imagens no total do site | 33 | — | Logotipo e fotos da equipe tratados à parte (`docs/image-assets.md`) |
| Links úteis, certidões e CRCs | 346 | 346 | Vários ainda usam `http://`; verificar destinos |
| Redirecionamentos de termos sem conteúdo | 6 | 6 | Temporários (307) para a letra do termo |
| Falhas de coleta | 0 | — | |

Simulação de importação: 0 erros de validação; plano de 7 imagens, 7 artigos, 1.248 termos, 346 links e
6 redirecionamentos.

## Importação realizada (5/12/2026)

Rodada com `npm run migrate:import:apply`, sem erros. Contagens conferidas direto no banco:

| Item | No banco |
| --- | ---: |
| Artigos publicados | 7 (todos marcados para revisão) |
| Termos publicados | 1.242 (248 marcados para revisão) |
| Termos em rascunho | 6 |
| Links úteis | 346 (160 links úteis, 159 certidões, 27 conselhos) |
| Imagens | 7 |
| Redirecionamentos de termos sem conteúdo | 6 (307) |
| Slugs de termos duplicados | 0 |

Uma segunda execução logo depois não gravou nada (tudo `skipped`): o script pode ser rodado de novo sem duplicar
conteúdo. Termos relacionados ficaram vazios, porque o site anterior não tinha essa ligação; podem ser
preenchidos no painel.

## Regras aplicadas na extração

- **Slugs mantidos**: todos os termos e artigos mantêm o slug antigo. Posts que ficavam na raiz do domínio passam
  para `/blog/<slug>` com redirecionamento permanente (308).
- **Nome do termo**: o título público em forma de pergunta ("O que é ativo diferido?") vira o título da página; o
  nome canônico ("Ativo diferido") vira o termo exibido na lista A–Z.
- **Letra**: calculada pela primeira letra do termo canônico. Em 13 casos ela difere da letra do site antigo (ex.:
  "Como organizar contas a pagar" estava em O; o termo canônico "Contas a pagar" vai para C). A letra pode ser
  ajustada no painel.
- **Categorias do blog**: receita saúde, imposto de renda, MEI, tributos e impostos, gestão empresarial; atribuídas
  pelo título. As categorias antigas ficam registradas no artigo.
- **Conteúdo**: títulos, parágrafos, listas, tabelas, citações, links e imagens são preservados. Removidos apenas
  scripts, anúncios, botões de compartilhamento e formulários. Links internos antigos são reescritos para as rotas
  novas.
- **Datas**: artigos usam a data de publicação original. Para termos, a única data disponível é o `lastmod` do
  sitemap.
- **Revisão**: 7 artigos e 248 termos ficaram com `review_pending` (conteúdo datado, menções a anos, alíquotas ou
  prazos, ou extração com alertas). Eles aparecem na tela "Revisões" do painel.

## Duplicados e casos para a cliente decidir

- Dois artigos de Imposto de Renda: a versão "2025" e a versão atualizada para 2026 (slug terminado em `-2`). Ambos
  foram importados; decidir se o antigo deve ser arquivado.
- "Fluxo de caixa" aparece em dois termos com abordagens diferentes. Ambos foram mantidos.
- Detalhes em `docs/client-validation.md`.
