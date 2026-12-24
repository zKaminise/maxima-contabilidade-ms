# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Quem decide contratar:** médicos, dentistas e donos de clínicas; produtores rurais; gestores de associações e
  ONGs; donos de micro e pequenas empresas de Campo Grande e do interior do MS. Pessoas ocupadas, que abrem o site
  pelo celular entre um atendimento e outro, muitas vezes vindas do Google ou do Instagram, e precisam confiar no
  escritório antes de mandar a primeira mensagem.
- **Quem consulta:** quem chega pela busca em um termo do glossário ou em um artigo (Imposto de Renda, regimes,
  obrigações) e quer entender o assunto em linguagem simples.
- **Quem mantém:** a equipe da Máxima, que publica artigos e verbetes pelo painel (`/admin`).

## Product Purpose

Site institucional e de consulta da Máxima Assessoria Contábil. A função principal é levar o visitante a falar com
um contador pelo WhatsApp (ou telefone). A secundária é ser referência de consulta com o glossário (mais de 1.200
verbetes) e o blog. Sucesso: o visitante entende em segundos o que o escritório faz e para quem, sente que é uma
empresa séria e confiável, e chama no WhatsApp.

## Positioning

Escritório em Campo Grande desde 2013, com equipe separada por área (contábil, fiscal e departamento pessoal) e
especialização em quatro públicos com regras próprias: saúde, rural, terceiro setor e micro e pequenas empresas.
Gente real, com rosto e nome, que atende pelo WhatsApp.

## Operating Context

- Contato acontece pelo WhatsApp, com mensagens prontas por assunto (abrir empresa, trocar de contador, pagar menos
  imposto, Imposto de Renda), configuráveis no painel.
- Conteúdo público: home, serviços, especialidades (4), sobre, contato, perguntas frequentes, links úteis, blog,
  glossário de A a Z, política de privacidade.
- Escritório físico na Rua Alexandre Fleming, 693, Vila Bandeirantes, Campo Grande (MS). Atendimento de segunda a
  sexta, das 8h às 18h (a confirmar com a cliente).

## Capabilities and Constraints

- Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind 4, Supabase. Hospedado na Vercel.
- Toda a funcionalidade atual precisa continuar funcionando: busca do glossário, navegação por letras, sumário de
  artigos, FAQ, mensagens prontas do WhatsApp, botão flutuante, painel.
- Acessibilidade WCAG 2.2 AA e testes E2E com axe em todas as páginas públicas.
- Repositório público: sem credenciais, backups ou dados pessoais.
- IA só no robô do blog (artigos novos a partir de notícias, com aprovação por padrão). Nunca altera conteúdo existente.

## Brand Commitments

- Logotipo oficial (infinito de traço duplo, marinho e dourado) em `public/images/marca/`.
- Marinho e dourado do logotipo continuam sendo as cores principais (confirmado pelo responsável em 10/12/2026).
- Fotos reais da equipe, com os uniformes lilás, continuam no site (confirmado em 10/12/2026).
- Texto em português do Brasil, direto, em segunda pessoa. O botão principal é sempre "Chamar no WhatsApp".
- Nome na aba do navegador: a home mostra só "Máxima Contabilidade"; as outras páginas, "Página | Máxima
  Contabilidade" (decidido em 10/12/2026).

## Evidence on Hand

- Fundação em 25/02/2013, CNPJ 17.656.159/0001-61, endereço e telefones (veja `docs/client-validation.md`).
- Fotos reais: equipe completa, recepção, logo na parede e retratos individuais (`public/images/equipe/`).
- Nomes e áreas de cinco pessoas da equipe.
- Avaliações reais no Google: seis avaliações de 5 estrelas, enviadas em 10/12/2026 por print, estão na home
  (`GOOGLE_REVIEWS` em `src/lib/site/content.ts`), com o texto publicado e o nome abreviado. O link do perfil, a
  nota geral e a quantidade total ainda não foram enviados: não exibir nota geral nem contagem até recebê-los.
- Não existem números de clientes, prêmios ou selos confirmados. Não inventar.

## Product Principles

1. Confiança antes de tudo: cada página precisa parecer de uma empresa séria, com gente real por trás.
2. Uma ação clara: falar com um contador pelo WhatsApp, sem caçar o botão.
3. Linguagem simples para quem não é da área; consulta rápida no glossário e no blog.
4. Só fatos confirmados: nada de números, clientes ou selos sem fonte.

## Accessibility & Inclusion

WCAG 2.2 AA: um H1 por página, rótulos em todos os campos, foco visível, alvo de toque de 44 px ou mais, contraste
verificado, `prefers-reduced-motion` respeitado. Público de várias idades, com leitura frequente no celular.
