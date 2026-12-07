# DESIGN.md — Máxima Contabilidade MS

Guia visual do site público e do painel. Antes de criar ou alterar uma tela, leia
este arquivo. Os tokens ficam em `src/app/globals.css`, que é a fonte da verdade.

## Assunto, público e função

- **Assunto:** escritório de contabilidade em Campo Grande (MS), fundado em 2013,
  especializado em profissionais da saúde, produtores rurais, terceiro setor e
  micro e pequenas empresas.
- **Público:** médicos, dentistas e donos de clínicas; produtores rurais;
  gestores de associações e ONGs; donos de pequenas empresas de todo o MS. São
  pessoas ocupadas, que leem pelo celular e precisam confiar antes de chamar.
- **Função principal:** levar a pessoa a falar com um contador (WhatsApp ou
  telefone). **Função secundária:** ser referência de consulta, com o glossário
  (mais de 1.200 verbetes) e o blog.

## Ponto de vista

A identidade nasce de três materiais reais da marca:

1. **O infinito de traço duplo do logotipo.** Ele vira a assinatura do site: o
   sublinhado duplo dourado (`text-decoration-style: double`). Esse sublinhado só
   aparece onde há ação: nos links das especialidades no título principal, nos
   links de texto corrido e no item ativo do menu.
2. **Marinho e dourado do logotipo,** para tinta e destaque.
3. **O lilás dos uniformes da equipe,** que aparece em todas as fotos reais.
   Ele vira a névoa dos painéis de fundo, para que as fotos e o site conversem.

A ousadia fica em um lugar só: o título da home, em serifa grande, que diz em uma
frase o que o escritório faz e onde ("Contabilidade em Campo Grande para abrir,
organizar e fazer crescer a sua empresa"). Quem chega precisa entender isso antes de
qualquer outra coisa. O resto é calmo e disciplinado.

## Cores

| Token | Hex | Uso |
| --- | --- | --- |
| `--ink` | `#1B2F4E` | Títulos, texto forte, fundo de blocos de destaque |
| `--navy` | `#243B5E` | Marinho do logotipo: rodapé, bloco do glossário |
| `--gold` | `#B8964A` | Traços e sublinhado duplo (sobre marinho, só traços ou texto ≥ 24px: contraste 4,0:1) |
| `--gold-bright` | `#E4BD54` | Fundo do botão principal (texto em `--ink`) |
| `--gold-text` | `#7A6124` | Dourado legível sobre fundo claro (contraste ≥ 4,5:1) |
| `--lilac` | `#F2EDF6` | Névoa: painéis de fundo atrás de fotos e seções alternadas |
| `--paper` | `#FCFCFD` | Fundo da página |
| `--text` | `#26303E` | Texto corrido |
| `--muted` | `#59626F` | Texto secundário (contraste ≥ 6:1 sobre `--paper`) |
| `--line` | `#DCE1E8` | Fios e bordas |
| `--whatsapp` | `#1DA851` | Só o botão flutuante do WhatsApp: verde reconhecível, escurecido para o símbolo branco ter contraste 3:1 |

Não use dourado claro para texto sobre fundo claro. Não use gradientes
decorativos nem sombras como enfeite. Sombras só em elementos que flutuam (menu
móvel, diálogos).

## Tipografia

- **Newsreader** (serifa editorial com eixo óptico): títulos, termos do glossário
  e corpo de artigos e verbetes. Em leitura longa usa 1,2rem, `line-height` 1,7 e
  medida de 68 caracteres no máximo.
- **Schibsted Grotesk** (sem serifa, firme): navegação, botões, formulários,
  textos curtos das páginas institucionais e todo o painel.
- **Escala modular** de razão 1,25: 0,8 · 1 · 1,25 · 1,563 · 1,953 · 2,441 ·
  3,052 · 3,815rem. O título da home usa `clamp(2.5rem, 6vw, 4.75rem)`.
- **Peso:** títulos em 500, nunca em negrito pesado. Ênfase no texto em 600.
- **Evite** caixa-alta em rótulos, sobretítulos acima de cada seção e destaque de
  uma palavra solta em títulos. A exceção são os links de especialidade, que são
  navegação.

## Layout

- Alinhamento à esquerda. Grade de 12 colunas, com largura máxima de 76rem e
  margens laterais `clamp(1.25rem, 4vw, 3rem)`.
- **Home:** título à esquerda (7 colunas) e foto real da equipe à direita, sem
  painel atrás. Três botões: "Chamar no WhatsApp" (dourado, linha inteira) e, abaixo,
  "Abrir minha empresa" e "Trocar de contador", que abrem o WhatsApp com a mensagem
  pronta. O telefone fica numa linha de texto ("Prefere ligar?"). Logo abaixo, "Do que você precisa?": quatro atalhos que abrem o
  WhatsApp com a mensagem já escrita (abrir empresa, trocar de contador, pagar menos
  imposto, Imposto de Renda). Especialidades em lista com fios, não em cartões. O
  bloco do glossário é marinho, com o alfabeto como elemento visual.
- **WhatsApp flutuante:** botão redondo verde, com o símbolo do WhatsApp, fixo no
  canto inferior direito em todas as páginas e tamanhos de tela. No rodapé, o link
  da direita tem margem para não ficar embaixo dele.
- **Artigos e verbetes:** coluna de leitura única; o sumário fica à direita em
  telas largas e recolhido no celular.
- **Raio:** 4px em campos, 6px em botões, 0 em fotos grandes e painéis. Não use o
  mesmo raio em tudo.

```
┌ logo ───── Serviços  Especialidades  Blog  Glossário  Sobre  Contato  [WhatsApp]
│
│ Contabilidade em Campo Grande          ┌──────────────┐
│ para abrir, organizar e fazer          │  foto real   │
│ crescer a sua empresa                  │  da equipe   │
│ O que fazemos e para quem.             │              │
│ [      Chamar no WhatsApp       ]      │              │
│ [Abrir minha empresa] [Trocar de contador]            │
│ Prefere ligar? (67) ...                └──────────────┘
│ ✓ desde 2013  ✓ todo o MS  ✓ equipe por área       (◉) ← WhatsApp flutuante
├──────────────────────────────────────────────────────────
│ Do que você precisa?
│ Abrir empresa │ Trocar de contador │ Pagar menos imposto │ Imposto de Renda
├──────────────────────────────────────────────────────────
│ Profissionais da saúde ........ texto ........ ver
│ Contabilidade rural ........... texto ........ ver
```

## Movimento

- Respeite `prefers-reduced-motion` em tudo.
- Sem animação de entrada por seção. Movimento só como resposta a uma ação:
  abrir o menu, expandir o FAQ, confirmar um salvamento. Duração de 150 a 220ms,
  com `cubic-bezier(.2,.7,.2,1)`.

## Acessibilidade (piso, não enfeite)

- Foco visível: anel de 2px em `--gold-text` com 2px de afastamento.
- Áreas de toque de pelo menos 44×44px. Link "Pular para o conteúdo".
- Contraste AA verificado para todas as combinações de token acima.

## Texto

Português do Brasil, direto, em segunda pessoa ("você"). Botões dizem o que
acontece ("Chamar no WhatsApp", "Abrir minha empresa", "Pedir um orçamento pelo
WhatsApp", "Salvar rascunho", "Publicar"). O botão principal do site é sempre o
mesmo: "Chamar no WhatsApp" (`WhatsappButton`), com o símbolo do WhatsApp
(`WhatsappIcon`) para o visitante saber para onde o clique leva. Não invente
números, clientes, depoimentos ou selos: o site só mostra dados confirmados
(veja `docs/client-validation.md`).
