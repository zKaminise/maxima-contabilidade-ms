---
version: 1
slug: "src-app-site-page-tsx"
primary_target: "src/app/(site)/page.tsx"
related_targets: ["src/app/(site)/layout.tsx","src/app/globals.css"]
---

# Site público da Máxima: home e páginas institucionais

Mode: Persuade (home, serviços, especialidades, sobre, contato, FAQ). Blog, artigos e glossário são Read e herdam o
mundo com sobriedade (coluna de leitura, sem treliça no meio do texto).

Audience and job: donos de clínicas, produtores rurais, gestores de ONGs e pequenas empresas do MS, no celular, que
precisam confiar antes de chamar. Action: Chamar no WhatsApp (ou um atalho com mensagem pronta). Proof: fotos e
nomes reais da equipe, desde 2013, CNPJ, endereço, equipe por área, glossário com mais de 1.200 termos. Avaliações
do Google só quando a cliente enviar link, nota e quantidade. Constraints: nenhuma funcionalidade perdida, WCAG 2.2
AA, E2E com axe, painel fora do escopo.

Memorable moment: a treliça de cobogó acende da direita para a esquerda como o sol atravessando o brise, e a
mensagem do WhatsApp se escreve sozinha ao lado do botão.

## Direction contract

THESIS: o site é um prédio modernista de Campo Grande: uma treliça de cobogó desenhada a partir do infinito do logo
filtra luz dourada sobre a equipe real. Recusa o padrão da categoria (página branca, foto de banco, cartões com
ícones) e o visual editorial de serifa e fios que o site tinha.

OWN-WORLD: chão de concreto claro #E5E7E6 e papel #FBFBFA; sombra marinha #13243F e marinho do logo #1B2F4E em
campos inteiros (painel da treliça, faixa de contato, glossário, rodapé); dourado sol #E4BD54 só como luz (botão
principal, manchas de luz pela treliça); dourado metálico #B8964A nos aros da treliça e fios; #7A6124 para dourado
legível no claro. Módulo: bloco quadrado com abertura em infinito (dois círculos que se tocam) e aro dourado
duplo. Letra: Archivo com eixo de largura, títulos semiexpandidos (112–120%) em 560–650 como letreiro de fachada;
texto em Archivo largura normal. Raio 4px em controles, 0 em painéis e fotos. Fio marinho de 3px abre as faixas.

STORY: o visitante entende em uma frase o que o escritório faz e onde, vê a equipe real atrás da treliça, vê
exatamente a mensagem que o botão envia, encontra provas reais (2013, CNPJ, endereço, nomes) e toca em Chamar no
WhatsApp ou num atalho de mensagem pronta.

FIRST VIEWPORT: desktop 1440: à esquerda (7 colunas), sobre concreto com padrão inclinado de luz dourada vindo da
direita: H1 de ~4.25rem em Archivo expandido, texto de apoio, botão principal dourado grande com o balão da
mensagem do WhatsApp ao lado, dois botões de contorno, linha do telefone e faixa de 3 fatos sob fio marinho de 3px
no pé. À direita (5 colunas, altura toda): foto da equipe vista através de um painel marinho de cobogós cobrindo
~45% à esquerda, com aros dourados, e legenda no canto. Celular: H1, texto, botão e balão, e a foto com faixa de
treliça logo abaixo. Ação principal na coluna da esquerda, acima da dobra.

FORM: Cobogó: sombra boa, posição 4 da minha lista (1 Papel de segurança, 2 Pasta AZ, 3 Modernismo institucional
brasileiro, 4 Cobogó, 5 Ipê-amarelo, 6 Revista regional, 7 Livro-razão). seed:c79098996b04046d. Raises: terminal
(mensagem que se escreve), torre (faixas na medida do módulo), 1 bit (estado com marca além da cor), seda (tom
aceso fixo nos estados ativos), Bazaar (foto e título se respondem por uma costura da grade). Interação
assinatura: ao abrir, as aberturas da treliça acendem numa varredura da direita para a esquerda (uma vez, ~1,2s) e
a mensagem se digita; nas linhas de especialidade, o hover desenha a sombra da treliça sob a linha. Gramática de
movimento: ease-out exponencial de 200 a 700ms, conteúdo visível por padrão, movimento reduzido = estático.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Atualização de 10/12/2026

A pedido da cliente, a treliça de cobogó, os aros dourados, a luz em bolinhas e a prévia da mensagem do WhatsApp
saíram do site. A abertura agora revela a foto limpa da equipe; o cabeçalho das páginas internas usa uma foto do tema
da página ao lado do texto sobre marinho. O estado atual está em `DESIGN.md`.
