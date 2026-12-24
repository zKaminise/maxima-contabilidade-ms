---
name: Máxima Contabilidade MS
description: Escritório de contabilidade em Campo Grande (MS); site público no mundo "Marinho e luz" e painel administrativo editorial.
colors:
  shade: "#13243f"
  ink: "#1b2f4e"
  navy: "#243b5e"
  sun: "#e4bd54"
  sun-hover: "#ecc865"
  sun-border: "#c9a23f"
  sun-soft: "#f3dfa2"
  lit: "#f4e7bd"
  gold: "#b8964a"
  gold-text: "#7a6124"
  concrete: "#e5e7e6"
  concrete-soft: "#eff0ef"
  paper: "#fbfbfa"
  white: "#ffffff"
  text: "#26303e"
  muted: "#59626f"
  line: "#dce1e8"
  line-strong: "#c3cbd6"
  on-navy-muted: "#c9d2df"
  whatsapp: "#1da851"
  whatsapp-hover: "#168a42"
  danger: "#a3321f"
  success: "#2c6a3f"
  success-bg: "#e9f4ec"
  warning-bg: "#fdf5df"
  lilac: "#f2edf6"
typography:
  display:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(4.6rem, 7.7vw, 7.6rem)"
    fontWeight: 620
    lineHeight: 0.94
    letterSpacing: "-0.022em"
    fontVariation: "'wdth' 114"
  headline:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.95rem, 3.6vw, 2.9rem)"
    fontWeight: 620
    lineHeight: 1.04
    letterSpacing: "-0.022em"
    fontVariation: "'wdth' 114"
  title:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 106"
  body:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  reading:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.72
  label:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 600
    lineHeight: 1.2
    fontVariation: "'wdth' 104"
  quote:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 4.3vw, 3.7rem)"
    fontWeight: 620
    lineHeight: 1.1
    fontVariation: "'wdth' 114"
  code:
    fontFamily: "ui-monospace, Cascadia Code, Consolas, monospace"
    fontSize: "0.85em"
    fontWeight: 400
  admin-heading:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontWeight: 500
    lineHeight: 1.15
  admin-body:
    fontFamily: "Schibsted Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  none: "0px"
  control: "4px"
  button-admin: "6px"
  bubble: "0 12px 12px 12px"
  full: "9999px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3rem)"
  container: "76rem"
  measure: "68ch"
  module: "72px"
  section: "4rem"
  section-lg: "6rem"
components:
  button-primary:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.shade}"
    rounded: "{rounded.control}"
    padding: "0.625rem 1.25rem"
    height: "2.875rem"
  button-primary-hover:
    backgroundColor: "{colors.sun-hover}"
  button-primary-lg:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.shade}"
    rounded: "{rounded.control}"
    padding: "0.875rem 1.6rem"
    height: "3.5rem"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.625rem 1.25rem"
    height: "2.875rem"
  button-outline-hover:
    backgroundColor: "{colors.lit}"
  button-ink:
    backgroundColor: "{colors.shade}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0.625rem 1.25rem"
    height: "2.875rem"
  button-ink-hover:
    backgroundColor: "{colors.ink}"
  field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem"
    height: "2.75rem"
  nav-item-active:
    backgroundColor: "{colors.lit}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "2.75rem"
  whatsapp-bubble:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.bubble}"
    padding: "0.7rem 0.9rem"
  whatsapp-float:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.white}"
    rounded: "{rounded.full}"
    size: "56px"
  contact-band:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.none}"
    padding: "4rem 0"
---

# Design System: Máxima Contabilidade MS

Guia visual do site público e do painel. Antes de criar ou alterar uma tela, leia este arquivo. Os tokens ficam em
`src/app/globals.css`, que é a fonte da verdade; este documento descreve o que está construído, não o que foi
planejado.

**Assunto:** escritório de contabilidade em Campo Grande (MS), fundado em 2013, especializado em profissionais da
saúde, produtores rurais, terceiro setor e micro e pequenas empresas. **Público:** médicos, dentistas e donos de
clínicas; produtores rurais; gestores de associações e ONGs; donos de pequenas empresas. Pessoas
ocupadas, que leem pelo celular e precisam confiar antes de chamar. **Função principal:** levar a pessoa a falar com
um contador (WhatsApp ou telefone). **Função secundária:** referência de consulta (glossário com mais de 1.200
verbetes e blog).

## Overview

**Creative North Star: "Marinho e luz"**

O site público é um escritório sério de Campo Grande visto em boa luz: marinho do logo em campos inteiros, papel e
concreto claro como chão, e dourado só onde há ação (o botão principal, o estado ativo, os fios sobre marinho). As
imagens são reais: a equipe na home e, nas páginas internas, fotos do tema de cada página. Nada de estampas: a
treliça de cobogó com aros dourados das primeiras versões foi retirada a pedido da cliente (10/12/2026) e não volta.

A letra é Archivo com eixo de largura: títulos semiexpandidos (114%) em peso 620, como letreiro de fachada; texto em
largura normal. As faixas abrem com um fio marinho de 3px. Controles têm raio de 4px; painéis e fotos têm canto vivo.
A home tem dois momentos autorais: a foto da equipe sobe na abertura e, nas especialidades, a foto troca com a rolagem.
Todo o resto é calmo e só responde a ações.

Este mundo substituiu o visual editorial anterior do site (Newsreader nos títulos, Schibsted Grotesk, o
"sublinhado duplo dourado" como assinatura e os painéis de névoa lilás). **O painel (`/admin`) não foi redesenhado**
e continua nesse visual; veja "Painel administrativo" em Components.

**Key Characteristics:**
- Concreto claro (`concrete`, `concrete-soft`) e papel (`paper`) como chão; marinho de sombra (`shade`, `ink`) em campos inteiros.
- Dourado sol (`sun`) só como luz e ação; dourado metálico (`gold`) só em fios, sublinhados e marcadores.
- Fotos reais e do tema, nunca estampa: sem treliça, aros, bolinhas ou padrões decorativos.
- Archivo semiexpandido nos títulos, Archivo normal no texto; nada de serifa no site.
- Fio marinho de 3px no topo de listas, tabelas, cartões e faixas.
- Um momento animado na abertura de cada página; na home, também a rolagem das especialidades. O resto só responde a ações.

## Colors

Concreto e papel embaixo, sombra marinha em campos inteiros, luz dourada só onde há ação.

### Primary
- **Dourado sol** (`sun`): fundo do botão principal (sempre com texto em `shade`), quadrado "Todos" do glossário, hover das letras do glossário, ícone aberto do FAQ, fio de 3px sobre marinho (Missão e Visão em Sobre). Hover do botão em `sun-hover`, borda em `sun-border`. O token `--gold-bright` tem o mesmo valor e é o nome usado no painel.
- **Sol claro** (`sun-soft`): bordas de destaque discretas (aviso no texto rico).
- **Tom aceso** (`lit`): estado ativo fixo (item do menu da página atual, hover das letras do glossário interno, hover do botão de contorno).

### Secondary
- **Sombra marinha** (`shade`): rodapé, fundo da foto da abertura, cabeçalho das páginas internas, botão escuro (`.btn-ink`), letra ativa do glossário, cor do tema do navegador.
- **Marinho do logo** (`ink`): títulos, texto forte, fios de 3px, contorno dos botões de contorno, campos inteiros da faixa de contato, do glossário da home e dos quadros de Sobre e Contato.
- **Marinho médio** (`navy`): só o hover do texto das perguntas do FAQ.

### Tertiary
- **Dourado metálico** (`gold`): sublinhado dos links, fio do rodapé (`gold` a 25%), grade do glossário na home (`gold` a 30–40%). Sobre marinho, só traços ou texto de 24px ou mais.
- **Dourado legível** (`gold-text`): dourado para texto sobre fundo claro (categoria do artigo, item ativo do menu do celular, anel de foco, marcadores de lista no texto rico, cursor de texto).
- **Verde WhatsApp** (`whatsapp`, hover `whatsapp-hover`): só o botão flutuante e os ícones pequenos do WhatsApp em legendas e atalhos. Escurecido para o símbolo branco ter contraste 3:1.

### Neutral
- **Concreto** (`concrete`): faixa de serviços da home, fundo de foto ainda carregando, código e cabeçalho de tabela no texto rico do site.
- **Concreto suave** (`concrete-soft`): faixas alternadas da home (atalhos, FAQ), legenda da foto no celular, quadros de destaque no texto rico.
- **Papel** (`paper`): fundo da página e do cabeçalho fixo (95% com desfoque).
- **Branco** (`white`): campos e lista de canais em Contato.
- **Texto** (`text`): texto corrido. **Apagado** (`muted`): texto secundário (contraste de pelo menos 6:1 sobre o papel).
- **Fio** (`line`) e **fio forte** (`line-strong`): divisórias entre linhas, borda dos campos, letras sem termos.
- **Texto sobre marinho** (`on-navy-muted`): texto secundário em campos marinhos; títulos e links ficam em branco.
- **Estados** (`danger`, `success`, `success-bg`, `warning-bg`): erros de formulário e quadros "dica" e "atenção" do texto rico.
- **Lilás** (`lilac`, e `lilac-deep`): token do painel. No site ele não aparece; ver a regra abaixo.

### Named Rules
**The Sun-Is-Light Rule.** O dourado sol só aparece onde há luz ou ação: o botão principal, o estado ativo, os fios sobre marinho. Nunca como fundo de seção, nunca como texto sobre fundo claro.

**The Whole-Field Shade Rule.** O marinho entra em campos inteiros, de borda a borda (faixa de contato, glossário, rodapé, cabeçalho das páginas internas), nunca em cartões soltos ou em faixas laterais finas.

**The Legacy Lilac Rule.** `--lilac` é token do painel, que ainda usa `bg-lilac`. Não traga o lilás de volta ao site e não renomeie o token sem migrar o painel.

## Typography

**Display Font:** Archivo (eixo `wdth`, via `next/font`, variável `--font-archivo`), com Segoe UI e system-ui de reserva
**Body Font:** Archivo em largura normal
**Label/Mono Font:** pilha monoespaçada do sistema (`ui-monospace, "Cascadia Code", Consolas, monospace`), só para código dentro do texto rico
**Painel:** Newsreader (títulos) e Schibsted Grotesk (interface), sem mudança

**Character:** uma sem serifa grotesca de fachada: larga e firme nos títulos, neutra e legível no texto. A largura
faz o papel que a serifa fazia no visual antigo.

O site recebe a Archivo pelo wrapper `.site-world` em `src/app/(site)/layout.tsx` (com `display: contents`, então não
cria caixa). Ele redefine `--face-serif`, `--face-sans`, `--font-serif` e `--font-sans` para `--face-display`. Por isso
classes como `font-serif` e o CSS do texto rico que usa `var(--font-serif)` saem em Archivo dentro do site e em
Newsreader no painel. A utilidade `font-display` aplica Archivo a 114% de largura e peso 620.

### Hierarchy
- **Display** (620, `clamp(4.6rem, 7.7vw, 7.6rem)`, 0,94, largura 114%; até `lg`, `clamp(2.3rem, 10.4vw, 4.6rem)`): só o H1 da home, curto, na largura toda.
- **Título de página interna** (620, `clamp(2.1rem, 4.4vw, 3.5rem)`, 1,04, largura 114%): H1 do `PageHeader`.
- **Headline** (620, `clamp(1.95rem, 3.6vw, 2.9rem)`, 1,04, largura 114%): títulos de seção (H2) da home; faixa de contato em `clamp(2.2rem, 5.4vw, 4.6rem)`; nomes na rolagem das especialidades em `clamp(1.9rem, 4.4vw, 3.9rem)`.
- **Title** (600, 1,15 a 1,35rem, 1,18, largura 106%): H3 e H4, nome das especialidades (até `clamp(1.55rem, 2.7vw, 2.15rem)`), atalhos, serviços, perguntas do FAQ, títulos dos artigos.
- **Body** (400, 1,0625rem, 1,6): texto corrido; textos de apoio em 1,08 a 1,15rem com no máximo cerca de 36rem de largura.
- **Leitura** (400, 1,125rem, 1,72, medida de 68 caracteres): artigos e verbetes (`.prose-content` dentro do site).
- **Label** (600 a 650, 0,9 a 1rem, largura 104% nos botões): botões, links de ação, metadados; legendas em 0,8 a 0,85rem.
- **Citação** (620, `clamp(1.6rem, 4.3vw, 3.7rem)`, 1,1, largura 114%): só a avaliação em destaque.
- **Code** (400, 0,85em, `ui-monospace, "Cascadia Code", Consolas, monospace`): só código em linha dentro do corpo de artigos e verbetes (`.prose-content code`), sobre `concrete` no site e `lilac` no painel, raio de 3px. É a fonte monoespaçada do sistema, não uma face da marca: nunca use em rótulos, números, botões ou títulos.

### Named Rules
**The Facade Rule.** Títulos sempre em Archivo semiexpandido (106 a 114%), peso 600 a 620, espaçamento negativo leve. Nunca negrito pesado, nunca serifa no site.

**The Sentence-Case Rule.** Sem caixa-alta em rótulos e sem sobretítulo acima dos títulos de seção. O título diz o que a seção é.

**The Tabular Rule.** Tabelas e datas usam algarismos tabulares (`tabular-nums`).

## Layout

- **Grade:** 12 colunas, largura máxima de 76rem (`container`), margens laterais `clamp(1.25rem, 4vw, 3rem)`. Alinhamento à esquerda.
- **Ritmo das faixas:** `py-16` (4rem) no celular e `py-20` a `py-24` (5 a 6rem) no desktop; a avaliação em destaque vai a 7rem. As faixas alternam papel, concreto e marinho, e uma seção grande de pouco texto (abertura, especialidades, avaliação) é seguida de uma compacta.
- **Abertura da home (1440):** campo `shade` com altura `min(100svh - 10.5rem, 46rem)` e uma faixa `sun` embaixo. O título manda: o destaque (`.hero-mark`) em `sun`, numa linha só, com o corpo calculado para ocupar até 60rem; o resto em branco, uma frase por linha. Depois, frase de apoio, texto e o botão grande. A foto ocupa 52% à direita e nasce do marinho por máscara. A faixa dourada mostra a contagem de dias do assunto do momento (ou "Prefere ligar?"), o telefone e o horário. Título, destaque, contagem e foto vêm de Configurações; sem assunto, "Contabilidade" é o destaque de "Contabilidade em Campo Grande". O botão geral do WhatsApp fica só no cabeçalho do site.
- **Celular (390):** destaque com uma palavra por linha se preciso, sempre dentro da margem; texto e botão de largura inteira sobre `shade`, a faixa dourada e, por último, a foto de borda a borda (16:10).
- **Cabeçalho das páginas internas:** campo `shade` com fio inferior `sun` de 3px. A partir de `lg`, o texto ocupa a esquerda (o conteúdo reserva 42% à direita) e a foto do tema ocupa 46% à direita, fundida ao marinho por máscara (transparente na borda esquerda, inteira a partir de 38%). No celular, a foto vira uma faixa no alto (16:7; 16:5 a partir de `sm`) que se apaga para baixo; o texto fica sempre sobre marinho liso.
- **Listas no lugar de cartões:** serviços são tabelas com fios; especialidades são a rolagem com foto (`SpecialtyStory`, home) ou uma faixa única de quatro painéis (`SpecialtyPanels`, Serviços); atalhos do WhatsApp são quatro linhas em letra grande, com o título da seção à esquerda.
- **Artigos e verbetes:** coluna de leitura única de 68 caracteres; sumário à direita em telas largas.
- **Cabeçalho fixo** de 4,5rem; `scroll-padding-top` de 6rem para âncoras.

## Elevation & Depth

O site é plano no geral. A profundidade vem do contraste de materiais (campo marinho contra papel, foto fundida
ao marinho), não de sombras. Sombras existem só em quatro lugares, sempre em marinho translúcido,
longas e suaves, nunca deslocadas: o botão principal, os painéis brancos que ficam "sobre o balcão" (atalhos da home e
canais de Contato), o botão escuro e os elementos que flutuam (menu do celular e botão do WhatsApp).

### Shadow Vocabulary
- **Botão principal** (`0 1px 2px rgb(19 36 63 / 0.16), 0 10px 20px -12px rgb(19 36 63 / 0.6)`; no hover `0 1px 2px rgb(19 36 63 / 0.2), 0 16px 28px -14px rgb(19 36 63 / 0.65)`): o botão dourado parece aceso e um pouco acima do chão.
- **Botão escuro** (`0 10px 20px -14px rgb(19 36 63 / 0.8)`).
- **Balcão** (`0 1px 2px rgb(19 36 63 / 0.08), 0 18px 40px -28px rgb(19 36 63 / 0.45)`): painéis brancos de atalhos e de canais.
- **Flutuante** (`0 2px 4px rgb(19 36 63 / 0.2), 0 10px 24px -6px rgb(19 36 63 / 0.45)` com anel branco de 4px a 70%): botão do WhatsApp; o menu do celular usa `0 18px 30px -20px rgb(19 36 63 / 0.45)`.

### Named Rules
**The Material-Not-Shadow Rule.** Para dar profundidade, use um campo marinho ou uma foto. Sombra só nos quatro papéis acima.

## Shapes

- **Canto vivo (0)** em painéis, faixas, fotos, cabeçalhos, tabelas e na grade do glossário.
- **4px** em botões do site, campos, itens do menu e letras do glossário.
- **Círculo** só no botão flutuante do WhatsApp, no ícone de abrir do FAQ e nas iniciais das avaliações.
- **Fio de 3px** marinho (`ink`) abre listas, tabelas, cartões de artigo, nomes da equipe, o FAQ e a faixa de fatos; sobre marinho, ou fechando um campo marinho, o fio é dourado sol (Missão e Visão, base do cabeçalho interno, topo da faixa de contato e do quadro Escritório).

## Components

### Buttons
Firmes e iluminados: o dourado acende, o contorno é desenhado a tinta. Todos ficam em `.btn` (altura mínima de
2,875rem, ícone à esquerda, `gap` de 0,5rem, peso 650, largura 104%, raio de 4px no site).
- **Principal (`.btn-primary`):** fundo `sun`, texto `shade`, borda de 1px `sun-border`, sombra de botão principal. "Chamar no WhatsApp" no cabeçalho do site, na faixa de contato e no menu do celular (sempre com `WhatsappIcon`), e "Abrir minha empresa" na abertura da home. A abertura e os banners internos não repetem "Chamar no WhatsApp".
- **Hover:** fundo `sun-hover`, sombra maior e uma faixa de luz branca inclinada atravessa o botão uma vez (760ms). Só em dispositivos com hover.
- **Ativo:** desce 1px e a sombra encolhe.
- **Contorno (`.btn-outline`):** transparente, texto `ink`, borda de 2px `ink`; hover em `lit`. Sobre marinho (`.on-navy`), texto branco e borda branca a 55%, hover com borda `sun` e fundo dourado a 14%. Usado nos atalhos "Abrir minha empresa", "Trocar de contador" e no telefone da faixa de contato.
- **Escuro (`.btn-ink`):** fundo `shade`, texto branco; hover `ink`. Para navegação secundária ("Ver todos os serviços").
- **Tamanhos:** `.btn-lg` com 3,5rem de altura ; `.btn-sm` no cabeçalho.
- **Clique confirmado (`data-sent`):** `WhatsappFeedback` marca qualquer link `https://wa.me/` clicado com `data-sent` por 2,6s; o ícone some e um check desenhado aparece no lugar (320ms), no botão e no flutuante. O visual fica todo no CSS.

### Hover das linhas e cartões (`.lattice-hover`)
Para linhas e guichês clicáveis (atalhos do WhatsApp, canais de Contato). No hover ou no foco, um fundo
`concrete-soft` liso se desenha da esquerda para a direita (`clip-path`, 560ms) e um fio `sun` de 3px cresce no topo
(`scaleX`, 560ms); a seta anda 4px. Sem estampa. No foco por teclado aparece inteiro.

### Abertura da home (`.hero-reveal`, `.hero-photo`)
A foto sobe de baixo para cima uma vez (`clip-path`, 1s, `--ease-out`). Enquanto a faixa sai da tela, a foto
desce 7% e amplia até 108% (`animation-timeline: scroll()`), só onde o navegador suporta e sem movimento reduzido.

### Rolagem das especialidades (`SpecialtyStory`)
Só na home. No desktop, a foto ocupa metade da tela, fixa sob o cabeçalho, e os quatro setores passam à esquerda (74svh
cada) com nome em letra grande, público, quatro serviços e "Ver especialidade". O setor que cruza o meio da tela define a
foto, que sobe por cima da anterior (`.story-photo`, `clip-path`, 850ms). A rolagem é a normal da página: nada prende nem
esconde texto. No celular cada setor traz a própria foto em cima. Com movimento reduzido a troca é imediata.

### Cabeçalho das páginas internas (`PageHeader`)
Trilha (`Breadcrumbs` com `onDark`), H1 em branco e introdução em `on-navy-muted` sobre `shade`, fechado por fio `sun`
de 3px. A foto do tema vem pela prop `image` (decorativa, `alt=""`) e `imagePosition` escolhe o enquadramento. Ao abrir,
a foto assenta de 106% para 100% (1,6s, uma vez). As fotos ficam em `public/images/banners/`, uma por página, com a
origem registrada em `docs/banners.md`; as especialidades escolhem a sua no mapa `BANNERS` da página. O banner não tem botão de WhatsApp (ele já está no
cabeçalho do site). Conteúdo extra dentro do cabeçalho usa as cores sobre marinho (por exemplo, a busca do glossário com `tone="navy"`).
`tone="plain"` (política de privacidade) tira a foto e fica só no papel.

### Faixa de contato (`ContactBand`)
Campo `ink` inteiro no fim das páginas, aberto por fio `sun` de 3px: título em branco, texto em `on-navy-muted`, botão
principal grande e o telefone em botão de contorno sobre marinho. Sem estampa ao fundo.

### Perguntas frequentes (`FaqList`)
`details` nativo, abre com fio `ink` de 3px e divisórias `ink` a 15%. Pergunta em Archivo semiexpandido (1,15rem);
ícone de mais num círculo de 2rem com borda `ink`, que gira 45° e enche de `sun` ao abrir (300ms).

### Avaliações do Google (`GoogleReviews`)
Depois das especialidades, na home. A primeira avaliação de `GOOGLE_REVIEWS` ocupa um campo `ink` de borda a borda, no
estilo Citação, com estrelas `sun`. As outras cinco são citações abertas por fio `ink` de 3px (três e duas por linha), com
estrelas `gold`; no celular correm de lado, com a próxima aparecendo na borda. O autor aparece como iniciais num círculo,
nunca com a foto da pessoa, mais o nome abreviado e "Avaliação no Google". Estrelas são ícones Lucide preenchidos, com
"5 de 5 estrelas" para leitores de tela. Sem nota geral, contagem ou data relativa.

### Equipe
Na home, os cinco retratos ficam encostados, de borda a borda, com nome e área embaixo. No celular a primeira pessoa
ocupa a linha inteira.

### Especialidades (`SpecialtyPanels`)
Faixa única de quatro painéis encostados (Serviços): foto do tema em cima (4:5 no desktop, 4:3 em duas colunas) e
legenda sobre `ink` embaixo, com nome, público e "Ver especialidade". No hover a foto amplia 4% e um fio `sun` cresce no
topo da legenda. No celular, cada painel vira uma linha com a foto à esquerda (7,5rem). As fotos e os enquadramentos vêm
de `SPECIALTIES[].image`, as mesmas dos banners. Na página Especialidades as fotos aparecem em 16:9 sobre a lista de cada setor.

### Cartão de artigo (`ArticleCard`)
Capa 16:10 de canto vivo sobre concreto (amplia 4% no hover, 500ms), fio `ink` de 3px, metadados com a categoria em
`gold-text` e a data, título de 1,3rem com sublinhado dourado de 2px no hover; o cartão inteiro é clicável. Sem
borda, sem sombra. Variantes: `wide` (deitado, abre o blog), `large` (maior, abre a lista da home) e `compact` (foto pequena ao lado).
Dentro do artigo, a capa entra inteira na coluna de leitura, sem recorte.

### Navegação
- **Cabeçalho:** fixo, papel a 95% com desfoque e fio `line` embaixo; 4,5rem de altura. Itens com 2,75rem de altura mínima; hover com sublinhado `gold` de 2px; página atual em `lit` (o tom aceso), não sublinhada. Botão principal pequeno à direita.
- **Celular:** botão de menu de 44px; painel com itens de 3,25rem em Archivo semiexpandido (1,35rem), página atual em `gold-text`, e o botão principal em largura total. Fecha com Esc e ao navegar.
- **Glossário por letra (`LetterNav`):** quadrados de 44px; hover `lit`, letra atual em `shade` com texto branco; letras sem termos em `line-strong`, riscadas. Na home, a grade de letras fica sobre `ink` com divisórias douradas, letras sem termos riscadas na diagonal e o quadrado "Todos" em `sun`.
- **Rodapé:** campo `shade`; contatos com sublinhado duplo dourado (`link-double`), demais links clareiam para branco no hover; CNPJ e razão social na linha de baixo, sobre fio `gold` a 25%.

### WhatsApp flutuante
Círculo verde de 56px (60px a partir de `sm`) no canto inferior direito, em todas as páginas do site, respeitando a
área segura do iPhone. O link de privacidade do rodapé tem margem para não ficar embaixo dele.

### Links e marcadores
Links de texto (telefone na abertura, "Ver todos os artigos", contatos do rodapé, links do texto rico) usam o
sublinhado duplo `gold` com hover em `ink`. No visual novo ele é só o estilo de link, não mais a assinatura do site.
Listas de fatos e de itens (`CheckList`) usam o ícone Lucide `Check` em `gold-text` como marcador.

### Texto rico do site (`.site-world .prose-content`)
Archivo 1,125rem/1,72 com medida de 68 caracteres; código e cabeçalho de tabela em `concrete`. Quadros de destaque
com borda de 1px e fio superior de 3px (`ink`, `gold-text` em "atenção", `success` em "dica"), sem faixa lateral.

### Painel administrativo (`/admin`)
Fora do mundo do site, de propósito. Não fica dentro de `.site-world`, então usa Newsreader nos títulos e no corpo dos
textos ricos e Schibsted Grotesk na interface, botões com raio de 6px, `bg-lilac` em estados selecionados e na tela de
login, e o visual editorial anterior. Não "conserte" o painel para o mundo do site, nem traga Newsreader, lilás ou
botões de 6px para o site. Uma mudança no painel é um projeto à parte.

## Do's and Don'ts

### Do:
- **Do** começar toda página pública dentro de `.site-world` (o layout de `(site)` já faz isso) e usar os tokens de `globals.css`.
- **Do** manter um só momento animado na abertura: a foto da equipe sobe (home) ou a foto do banner assenta (páginas internas). Além dele, só a troca de fotos das especialidades, na home. O resto só responde a ações (hover, foco, clique).
- **Do** animar com `--ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`) entre 180 e 760ms nas respostas a ações e até 1,8s no momento da abertura; o conteúdo é sempre visível sem animação.
- **Do** respeitar `prefers-reduced-motion`: a regra global zera duração e atraso de animações e transições, e as fotos aparecem já no estado final.
- **Do** escolher fotos de banner que digam o tema da página, sem texto ou marca visíveis, e conferir o enquadramento em 390, 820 e 1440 de largura.
- **Do** usar fotos e nomes reais da equipe e só dados confirmados (desde 2013, CNPJ, endereço, equipe por área, número de verbetes vindo do banco).
- **Do** garantir WCAG 2.2 AA: contraste verificado nos tokens, foco visível com anel de 2px em `gold-text` (`sun` sobre marinho) a 2px de distância, áreas de toque de pelo menos 44 × 44px, link "Pular para o conteúdo", H1 único e axe passando nos testes E2E (`tests/e2e/public.spec.ts`).
- **Do** marcar estado com algo além da cor: check no clique do WhatsApp, letra riscada sem termos, ícone que gira no FAQ, tom aceso fixo no item ativo.
- **Do** escrever em português do Brasil, em segunda pessoa, com botões que dizem o que acontece ("Chamar no WhatsApp", "Abrir minha empresa").

### Don't:
- **Don't** usar sobretítulos (eyebrows) acima dos títulos, nem rótulos em caixa-alta.
- **Don't** usar cartões com faixa lateral colorida; destaque é fio superior de 3px.
- **Don't** usar texto com gradiente.
- **Don't** usar emoji como ícone; os ícones são Lucide e o símbolo do WhatsApp em SVG.
- **Don't** usar treliça, aros dourados, bolinhas ou qualquer estampa decorativa em fundos, fotos, cartões ou hovers (pedido da cliente).
- **Don't** pôr texto sobre a foto do banner; ele fica sobre marinho liso. Só o fim do destaque da home pode avançar sobre a parte da foto com até 22% de opacidade (contraste acima de 4:1 mesmo com foto branca).
- **Don't** inventar dados de cliente: nada de nota geral ou quantidade de avaliações, depoimentos, selos, número de clientes ou logotipos de clientes. Só entram avaliações reais enviadas pela cliente (hoje, as seis de `GOOGLE_REVIEWS`); nota geral e contagem só com link do perfil (veja `docs/client-validation.md`).
- **Don't** usar o dourado sol como texto sobre fundo claro nem como fundo de seção. A única faixa dourada é a do pé da abertura da home.
- **Don't** trazer de volta ao site a serifa Newsreader, a Schibsted Grotesk, os painéis lilás ou o sublinhado duplo como assinatura de título.
- **Don't** usar sombras deslocadas e duras nem sombra como enfeite fora dos quatro papéis de Elevation & Depth.
- **Don't** aplicar o visual do site ao painel.
