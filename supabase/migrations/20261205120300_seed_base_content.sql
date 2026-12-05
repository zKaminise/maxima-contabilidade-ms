-- Conteúdo base do site (idempotente).
--
-- Todos os dados abaixo foram extraídos do site anterior
-- (maximacontabilidadems.com.br, dezembro de 2026). Nada foi inventado:
-- divergências encontradas estão listadas em docs/client-validation.md.

-- ---------------------------------------------------------------------------
-- Categorias editoriais do blog
-- ---------------------------------------------------------------------------
insert into public.categories (content_type, name, slug, description, sort_order) values
  ('article', 'Receita Saúde', 'receita-saude', 'Obrigações e oportunidades para profissionais e clínicas da área da saúde.', 10),
  ('article', 'Imposto de Renda', 'imposto-de-renda', 'Declaração, prazos e orientações sobre o Imposto de Renda.', 20),
  ('article', 'MEI', 'mei', 'Microempreendedor individual: obrigações, limites e formalização.', 30),
  ('article', 'Tributos e impostos', 'tributos', 'Planejamento tributário, reforma tributária e carga de impostos.', 40),
  ('article', 'Gestão empresarial', 'gestao-empresarial', 'Documentos, rotinas e organização contábil da empresa.', 50)
on conflict (content_type, slug) do nothing;

-- ---------------------------------------------------------------------------
-- Configurações públicas
-- ---------------------------------------------------------------------------
insert into public.site_settings (key, value, is_public) values
  ('company', jsonb_build_object(
    'brand_name', 'Máxima Contabilidade MS',
    'trade_name', 'Máxima Assessoria Contábil',
    'legal_name', 'Maxima Assessoria Contabil LTDA',
    'cnpj', '17.656.159/0001-61',
    'founded_at', '2013-02-25'
  ), true),
  ('contact', jsonb_build_object(
    'phone', '(67) 3042-3017',
    'phone_e164', '+556730423017',
    'whatsapp', '(67) 99653-0867',
    'whatsapp_e164', '5567996530867',
    'email', 'maximacontabilidadems@hotmail.com',
    'instagram', 'maxima_contabil'
  ), true),
  ('address', jsonb_build_object(
    'street', 'Rua Alexandre Fleming, 693',
    'district', 'Vila Bandeirantes',
    'city', 'Campo Grande',
    'state', 'MS',
    'postal_code', '79006-570',
    'country', 'BR',
    'latitude', -20.477880296955313,
    'longitude', -54.63705234520048,
    'service_area', 'Atendimento em todo o Mato Grosso do Sul'
  ), true),
  ('hours', jsonb_build_object(
    'label', 'Segunda a sexta, das 8h às 18h',
    'days', jsonb_build_array('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'),
    'opens', '08:00',
    'closes', '18:00'
  ), true),
  ('whatsapp_messages', jsonb_build_object(
    'default', 'Olá! Vim do site da Máxima Contabilidade e gostaria de falar com um contador.',
    'change_accountant', 'Olá! Vim do site e quero mudar de contador.',
    'open_company', 'Olá! Vim do site e quero abrir a minha empresa.'
  ), true),
  ('institutional', jsonb_build_object(
    'mission', 'Estamos comprometidos em ser parceiros estratégicos de nossos clientes, assessorar em cada novo desafio e tomada de decisões. Aqui, cada situação é tratada com foco e dedicação, visando a confiança, a segurança e a satisfação de todos os nossos parceiros.',
    'vision', 'Ser reconhecida como a principal parceira estratégica de micro e pequenas empresas, entidades do terceiro setor, profissionais da saúde e fazendas, oferecendo soluções contábeis completas e inovadoras. Guiados pelo símbolo do infinito, representamos a continuidade, a confiança e a dedicação em cada etapa da jornada dos nossos clientes rumo ao crescimento sustentável.',
    'values', jsonb_build_array(
      jsonb_build_object('title', 'Especialização técnica', 'text', 'Oferecemos serviços contábeis personalizados, com profundo conhecimento nas necessidades de micro e pequenas empresas, entidades do terceiro setor, profissionais da saúde e fazendas.'),
      jsonb_build_object('title', 'Compromisso com a qualidade', 'text', 'Garantimos excelência em cada entrega, priorizando a precisão, a eficiência e o atendimento às normas legais e regulatórias.'),
      jsonb_build_object('title', 'Conexão com o cliente', 'text', 'Entendemos os desafios de nossos parceiros e trabalhamos lado a lado para construir soluções práticas e estratégicas.'),
      jsonb_build_object('title', 'Transparência', 'text', 'Atuamos com clareza e ética, mantendo nossos clientes sempre informados e confiantes em todas as etapas do processo.'),
      jsonb_build_object('title', 'Proatividade', 'text', 'Antecipamos necessidades e oferecemos orientações assertivas, permitindo que nossos clientes tomem decisões com segurança.'),
      jsonb_build_object('title', 'Soluções inovadoras', 'text', 'Integramos tecnologia e conhecimento especializado para oferecer resultados otimizados e superar expectativas.'),
      jsonb_build_object('title', 'Parceria de longo prazo', 'text', 'Nos comprometemos em construir relações contínuas, sustentadas pela confiança e pelo impacto positivo nos negócios de nossos clientes.')
    )
  ), true),
  ('team', jsonb_build_array(
    jsonb_build_object('name', 'Marilde', 'role', 'Contadora', 'photo', '/images/equipe/marilde.webp'),
    jsonb_build_object('name', 'Yasmin', 'role', 'Departamento Fiscal', 'photo', '/images/equipe/yasmin.webp'),
    jsonb_build_object('name', 'Rafaela', 'role', 'Contábil', 'photo', '/images/equipe/rafaela.webp'),
    jsonb_build_object('name', 'Andreia', 'role', 'Departamento Pessoal', 'photo', '/images/equipe/andreia.webp'),
    jsonb_build_object('name', 'João Paulo', 'role', 'Departamento Fiscal-Contábil', 'photo', '/images/equipe/joao-paulo.webp')
  ), true)
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Perguntas frequentes (texto original do site anterior)
-- ---------------------------------------------------------------------------
insert into public.faq_items (context, question, answer, sort_order)
select v.context, v.question, v.answer, v.sort_order
from (values
  ('profissionais-da-saude', 'Sou profissional da saúde. A contabilidade pode me ajudar a pagar menos impostos legalmente?',
   'Sim! A Máxima Contabilidade é especializada em estratégias fiscais para profissionais da saúde, como médicos, dentistas, fisioterapeutas e clínicas. Analisamos o regime tributário ideal (Simples Nacional, Lucro Presumido ou Lucro Real) e oferecemos planejamento tributário que reduz a carga de impostos de forma segura e dentro da lei.', 10),
  ('contabilidade-rural', 'Tenho uma pequena propriedade rural. Preciso de contador mesmo assim?',
   'Com certeza! Mesmo pequenos produtores rurais precisam emitir notas fiscais, controlar receitas e despesas e, em alguns casos, declarar o Imposto de Renda. A Máxima ajuda você a organizar tudo e até a aproveitar benefícios como financiamentos, créditos rurais e emissão de DAP/CAF.', 20),
  ('terceiro-setor', 'Nossa ONG não visa lucro. Por que precisamos de contabilidade especializada?',
   'Porque o Terceiro Setor possui obrigações fiscais e legais específicas. Nós da Máxima Contabilidade garantimos que sua entidade mantenha a regularidade junto aos órgãos públicos, evite problemas com a Receita Federal e esteja pronta para receber convênios, doações e incentivos fiscais.', 30),
  ('geral', 'Qual a vantagem de contratar uma contabilidade especializada no meu setor?',
   'A Máxima Contabilidade conhece a legislação específica de cada área — saúde, agro e terceiro setor — e isso nos permite antecipar obrigações, evitar multas e gerar economia real para o seu negócio. É como ter um parceiro estratégico, não apenas um prestador de serviços.', 40),
  ('profissionais-da-saude', 'Quero abrir uma clínica, consultório ou instituto. Vocês ajudam com a parte legal e contábil?',
   'Sim, ajudamos do zero! Desde o planejamento e escolha do melhor tipo de empresa até o registro nos órgãos competentes (CRM, CRO, CNPJ, prefeitura), cuidamos de todo o processo para que você foque no que importa: seus pacientes e seu crescimento.', 50),
  ('terceiro-setor', 'Tenho dúvidas sobre isenções e imunidades para entidade do terceiro setor. A Máxima pode orientar?',
   'Claro! A Máxima Contabilidade orienta sobre como obter isenções de tributos municipais, estaduais e federais, além de te ajudar a manter todos os documentos e relatórios exigidos por lei para preservar essas imunidades. Tudo com transparência e segurança jurídica.', 60)
) as v(context, question, answer, sort_order)
where not exists (select 1 from public.faq_items f where f.question = v.question);
