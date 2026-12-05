# Auditoria do site anterior

Análise feita em 5/12/2026, só com acesso público (páginas, sitemaps e `/wp-json`). Nenhuma área administrativa
foi acessada e nada foi alterado no site atual.

## Plataforma

- WordPress com Elementor e Rank Math (SEO e "Local SEO", que gera `locations.kml`).
- Selo de avaliações Trustindex na página `/bio`.
- Conteúdo servido em `https://maximacontabilidadems.com.br/` com barra no fim das URLs.

## Conteúdo encontrado

| Tipo | Quantidade | URLs |
| --- | ---: | --- |
| Páginas | 8 | `/`, `/blog/`, `/links/`, `/links-uteis/`, `/crcs-estaduais/`, `/pagina-de-glossario/`, `/bio/`, `/home/` |
| Artigos | 7 | Na raiz do domínio (`/<slug>/`) |
| Termos do glossário | 1.248 | `/glossario/<slug>/` |
| Páginas de letra | 22 | `/alfabeto/<letra>/` (W, X, Y, Z sem termos) |
| Categorias do blog | 7 | `/category/<slug>/` (receita-saude, imposto-de-renda, mei, brasil, cnpj, contador, declaracao) |
| Links úteis, certidões e CRCs | 346 | Em 3 páginas |
| Imagens | 33 | `wp-content/uploads` |

Contagem por letra no site anterior: A 62, B 59, C 60, D 60, E 59, F 60, G 60, H 60, I 90, J 60, K 20, L 60, M 60,
N 60, O 60, P 60, Q 30, R 60, S 59, T 60, U 30, V 59.

## Pontos fortes a preservar

- Glossário grande e bem posicionado em buscas por termos contábeis: **todos os slugs foram mantidos**.
- Informações de contato completas (telefone, WhatsApp, e-mail, endereço, CNPJ) e fotos reais da equipe.
- Especialidades claras: profissionais da saúde, rural, terceiro setor, micro e pequenas empresas.

## Problemas encontrados

| Problema | Impacto | Como o novo site resolve |
| --- | --- | --- |
| Termos com o título em forma de pergunta como nome na lista | Lista A–Z difícil de ler ("O que é..." em O) | Termo canônico separado do título da página |
| 6 termos publicados sem texto | Páginas vazias indexáveis | Importados como rascunho, com 307 para a letra |
| 2 artigos de Imposto de Renda quase iguais | Conteúdo duplicado | Registrado para decisão da cliente |
| Conteúdo sem data de revisão | Risco de informação tributária desatualizada | Campos de revisão técnica, fila de revisões e aviso de atualidade |
| Muitos links úteis em `http://` | Avisos de segurança no navegador | Registrado para revisão; o painel permite corrigir |
| Páginas `/home/` e `/Home/` duplicando a inicial | Conteúdo duplicado | 308 para `/` |
| Imagens grandes em PNG/JPG | Carregamento lento | WebP/AVIF com tamanhos responsivos |
| Construtor visual pesado (Elementor) | Desempenho e acessibilidade | Páginas pré-renderizadas, HTML semântico, testes com axe |
| Edição dependente do WordPress | Equipe sem fluxo de revisão ou histórico claro | Painel próprio com rascunho, versões e revisão |

## Inconsistências de dados (para a cliente confirmar)

- Bairro escrito como "Vila Bandeirante" e "Vila Bandeirantes" em lugares diferentes.
- Um anúncio usa o telefone fixo como se fosse WhatsApp.
- Autoria dos artigos não identificada (o novo site mostra "Máxima Assessoria Contábil" até a cliente indicar).
- Descrição do Instagram diferente da do site.

Lista completa e decisões: `docs/client-validation.md`. De/para das URLs: `docs/legacy-url-mapping.csv`.
