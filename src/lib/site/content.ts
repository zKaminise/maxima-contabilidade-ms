/**
 * Textos institucionais fixos (especialidades e serviços).
 *
 * Escritos a partir do que o site anterior já afirmava (home, FAQ, descrição da
 * empresa e artigos). Não contêm números, clientes ou promessas novas.
 * Itens a confirmar com a cliente estão em docs/client-validation.md.
 */

export type Specialty = {
  slug: 'profissionais-da-saude' | 'contabilidade-rural' | 'terceiro-setor' | 'micro-e-pequenas-empresas';
  name: string;
  short: string;
  title: string;
  description: string;
  intro: string[];
  audience: string[];
  services: { title: string; text: string }[];
  faqContext: string;
  blogCategory?: string;
  glossaryQueries: string[];
  whatsappMessage: string;
  /** Foto do tema (origem em `docs/banners.md`): enquadramento no banner e no painel vertical da home. */
  image: { src: string; banner: string; panel: string };
};

export const SPECIALTIES: Specialty[] = [
  {
    slug: 'profissionais-da-saude',
    name: 'Profissionais da saúde',
    short: 'Médicos, dentistas, fisioterapeutas, psicólogos, clínicas e consultórios.',
    title: 'Contabilidade para profissionais da saúde em Campo Grande',
    description:
      'Planejamento tributário, Receita Saúde e abertura de clínicas e consultórios para profissionais da saúde, com escritório em Campo Grande.',
    intro: [
      'Quem atende pacientes tem pouco tempo para acompanhar mudanças na legislação. A Máxima cuida da parte contábil e fiscal para que você foque no consultório.',
      'Analisamos o regime tributário mais adequado ao seu caso (Simples Nacional, Lucro Presumido ou Lucro Real) e fazemos o planejamento tributário para reduzir a carga de impostos de forma segura e dentro da lei.',
    ],
    audience: ['Médicos e clínicas médicas', 'Dentistas e clínicas odontológicas', 'Fisioterapeutas e psicólogos', 'Consultórios, institutos e outros profissionais da saúde'],
    services: [
      { title: 'Planejamento tributário', text: 'Comparação entre os regimes tributários e escolha do mais vantajoso para a sua atuação.' },
      { title: 'Receita Saúde', text: 'Orientação para a emissão de recibos pelo Receita Saúde, o sistema da Receita Federal para serviços de saúde.' },
      { title: 'Abertura de clínica ou consultório', text: 'Do planejamento à escolha do tipo de empresa e ao registro nos órgãos competentes (CRM, CRO, CNPJ e prefeitura).' },
      { title: 'Rotina contábil, fiscal e pessoal', text: 'Apuração de impostos, obrigações mensais e folha de pagamento da equipe.' },
    ],
    faqContext: 'profissionais-da-saude',
    blogCategory: 'receita-saude',
    glossaryQueries: ['Receita Saúde', 'Lucro Presumido', 'Simples Nacional', 'Carnê-leão'],
    whatsappMessage: 'Olá! Vim do site e sou profissional da saúde. Gostaria de falar com um contador.',
    image: { src: '/images/banners/saude.webp', banner: '50% 60%', panel: '38% 50%' },
  },
  {
    slug: 'contabilidade-rural',
    name: 'Contabilidade rural',
    short: 'Produtores rurais e fazendas, do pequeno ao grande.',
    title: 'Contabilidade rural para produtores e fazendas',
    description:
      'Contabilidade rural em Campo Grande: notas fiscais, controle de receitas e despesas, Imposto de Renda e documentação para crédito rural.',
    intro: [
      'Mesmo pequenos produtores rurais precisam emitir notas fiscais, controlar receitas e despesas e, em alguns casos, declarar o Imposto de Renda.',
      'A Máxima ajuda você a organizar tudo isso e a aproveitar benefícios como financiamentos e créditos rurais.',
    ],
    audience: ['Pequenos produtores rurais', 'Fazendas e propriedades rurais', 'Pecuária e agricultura'],
    services: [
      { title: 'Notas fiscais e controle', text: 'Organização das notas fiscais e do controle de receitas e despesas da atividade rural.' },
      { title: 'Imposto de Renda da atividade rural', text: 'Apuração e declaração do resultado da atividade rural.' },
      { title: 'Crédito rural e financiamentos', text: 'Documentação contábil exigida para acessar financiamentos e créditos rurais.' },
      { title: 'DAP/CAF', text: 'Apoio na emissão do cadastro do agricultor familiar.' },
    ],
    faqContext: 'contabilidade-rural',
    glossaryQueries: ['Atividade rural', 'Nota fiscal', 'Livro caixa', 'Imposto de Renda'],
    whatsappMessage: 'Olá! Vim do site e sou produtor rural. Gostaria de falar com um contador.',
    image: { src: '/images/banners/rural.webp', banner: '50% 55%', panel: '80% 50%' },
  },
  {
    slug: 'terceiro-setor',
    name: 'Terceiro setor',
    short: 'Associações, ONGs e entidades sem fins lucrativos.',
    title: 'Contabilidade para o terceiro setor em Campo Grande',
    description:
      'Contabilidade para associações, ONGs e entidades sem fins lucrativos: regularidade, prestação de contas, isenções e imunidades.',
    intro: [
      'O terceiro setor tem obrigações fiscais e legais próprias. Uma entidade sem fins lucrativos também precisa de contabilidade, e de uma contabilidade que conheça essas regras.',
      'A Máxima mantém a sua entidade regular junto aos órgãos públicos, evita problemas com a Receita Federal e deixa tudo pronto para receber convênios, doações e incentivos fiscais.',
    ],
    audience: ['Associações', 'ONGs', 'Entidades sem fins lucrativos'],
    services: [
      { title: 'Regularidade da entidade', text: 'Obrigações contábeis e fiscais em dia junto aos órgãos públicos.' },
      { title: 'Isenções e imunidades', text: 'Orientação para obter isenções de tributos municipais, estaduais e federais e para preservá-las.' },
      { title: 'Documentos e relatórios', text: 'Manutenção dos documentos e relatórios exigidos por lei, com transparência.' },
      { title: 'Convênios e doações', text: 'Organização contábil para receber convênios, doações e incentivos fiscais.' },
    ],
    faqContext: 'terceiro-setor',
    glossaryQueries: ['Imunidade tributária', 'Isenção', 'Prestação de contas', 'Terceiro setor'],
    whatsappMessage: 'Olá! Vim do site e represento uma entidade do terceiro setor. Gostaria de falar com um contador.',
    image: { src: '/images/banners/terceiro-setor.webp', banner: '50% 45%', panel: '55% 50%' },
  },
  {
    slug: 'micro-e-pequenas-empresas',
    name: 'Micro e pequenas empresas',
    short: 'Abertura, Simples Nacional e a rotina contábil da sua empresa.',
    title: 'Contabilidade para micro e pequenas empresas em Campo Grande',
    description:
      'Abertura e fechamento de empresas, planejamento tributário, gestão de impostos e departamento pessoal para micro e pequenas empresas.',
    intro: [
      'Para a pequena empresa, cada imposto pago a mais pesa. A Máxima acompanha a sua empresa com consultoria contábil, planejamento tributário e gestão de impostos.',
      'Cuidamos também da abertura e do fechamento de empresas e da rotina do dia a dia, para que você tome decisões com segurança.',
    ],
    audience: ['Microempresas', 'Empresas de pequeno porte', 'MEI que está crescendo', 'Quem vai abrir a primeira empresa'],
    services: [
      { title: 'Abertura e fechamento de empresas', text: 'Escolha do tipo de empresa, registros e encerramento quando necessário.' },
      { title: 'Planejamento tributário', text: 'Análise do enquadramento e do regime tributário mais adequado.' },
      { title: 'Gestão de impostos', text: 'Apuração mensal dos tributos e cumprimento das obrigações fiscais.' },
      { title: 'Departamento pessoal', text: 'Folha de pagamento, admissões, férias e rescisões.' },
    ],
    faqContext: 'geral',
    blogCategory: 'mei',
    glossaryQueries: ['Simples Nacional', 'MEI', 'Pró-labore', 'Abertura de empresa'],
    whatsappMessage: 'Olá! Vim do site e tenho uma pequena empresa. Gostaria de falar com um contador.',
    image: { src: '/images/banners/pequenas-empresas.webp', banner: '50% 40%', panel: '66% 50%' },
  },
];

export function getSpecialty(slug: string) {
  return SPECIALTIES.find((s) => s.slug === slug) ?? null;
}

export const SERVICES: { title: string; text: string; items: string[] }[] = [
  {
    title: 'Abertura, alteração e fechamento de empresas',
    text: 'Orientação na escolha do tipo de empresa e do regime tributário, registros e encerramento.',
    items: ['Escolha do tipo de empresa', 'Registro nos órgãos competentes', 'Alterações contratuais', 'Encerramento de empresas'],
  },
  {
    title: 'Planejamento tributário',
    text: 'Estudo do regime mais vantajoso (Simples Nacional, Lucro Presumido ou Lucro Real) para pagar menos impostos dentro da lei.',
    items: ['Comparação entre regimes', 'Revisão do enquadramento', 'Acompanhamento das mudanças da reforma tributária'],
  },
  {
    title: 'Contabilidade e departamento fiscal',
    text: 'Escrituração contábil, apuração de impostos e entrega das obrigações acessórias.',
    items: ['Escrituração contábil', 'Apuração de tributos', 'Obrigações acessórias', 'Demonstrações contábeis'],
  },
  {
    title: 'Departamento pessoal',
    text: 'A rotina da sua equipe em dia, da admissão à rescisão.',
    items: ['Folha de pagamento', 'Admissões e rescisões', 'Férias e 13º salário', 'eSocial'],
  },
  {
    title: 'Imposto de Renda',
    text: 'Declaração do Imposto de Renda de pessoa física, inclusive para profissionais da saúde e produtores rurais.',
    items: ['Declaração anual', 'Carnê-leão', 'Atividade rural'],
  },
  {
    title: 'Consultoria contábil estratégica',
    text: 'Leitura dos números da empresa para apoiar decisões de crescimento.',
    items: ['Análise de resultados', 'Orientação para decisões', 'Atendimento próximo'],
  },
];

/**
 * Atalhos da home: cada opção abre o WhatsApp com a mensagem já escrita.
 * `settingsMessage` usa a mensagem editável em /admin/configuracoes; as demais são fixas.
 */
export const HELP_OPTIONS: {
  title: string;
  text: string;
  settingsMessage?: 'open_company' | 'change_accountant';
  message?: string;
}[] = [
  {
    title: 'Quero abrir uma empresa',
    text: 'Do tipo de empresa ao regime tributário e aos registros nos órgãos competentes.',
    settingsMessage: 'open_company',
  },
  {
    title: 'Quero trocar de contador',
    text: 'Conte como está a sua contabilidade hoje e veja como a Máxima pode assumir.',
    settingsMessage: 'change_accountant',
  },
  {
    title: 'Quero pagar menos imposto',
    text: 'Planejamento tributário para encontrar o regime mais vantajoso, dentro da lei.',
    message: 'Olá! Vim do site e quero saber se a minha empresa pode pagar menos imposto.',
  },
  {
    title: 'Preciso declarar o Imposto de Renda',
    text: 'Declaração de pessoa física, inclusive carnê-leão e atividade rural.',
    message: 'Olá! Vim do site e preciso declarar o meu Imposto de Renda.',
  },
];

/**
 * Avaliações reais do perfil da Máxima no Google, todas com 5 estrelas, enviadas pelo responsável pelo site em
 * 10/12/2026. O texto é o publicado pelo cliente (sem emoji); o nome vai abreviado (nome + inicial do sobrenome)
 * porque o repositório é público. A primeira é a de destaque. Não acrescentar avaliações sem fonte.
 */
export const GOOGLE_REVIEWS: { name: string; text: string }[] = [
  {
    name: 'Rita de Cássia G.',
    text:
      'Nossa contabilidade feita há 13 anos pela Máxima. Profissionais altamente qualificados e super atenciosos. ' +
      'Não troco nunca e recomendo de olhos fechados. Parabéns a empresa e aos profissionais envolvidos.',
  },
  {
    name: 'Hevelyn B.',
    text:
      'Nossa clínica é muito bem acessorada pela Máxima, que contribuiu para o crescimento em mais de 300% sem nenhuma ' +
      '“dor de cabeça”. Nos auxilia de forma maravilhosa com todos os CLT',
  },
  {
    name: 'Monica A.',
    text:
      'Muito boa!! Trabalho sério, competente e rápido, sempre compartilhando as informações com os clientes. ' +
      'A gente aprende sobre a nossa vida contabil',
  },
  {
    name: 'Isabela H.',
    text: 'Amei o atendimento! Resolveu todos os problemas contábeis e dúvidas que tinha',
  },
  {
    name: 'Odette P.',
    text:
      'Fiquei satisfeita com os serviços prestados pela Máxima A Contábil, por sua atenção e técnica de qualidade . Recomendo',
  },
  {
    name: 'Angela J.',
    text:
      'Profissional qualificados que nos recebem sempre com muita cordialidade e agilidade na entrega do serviço ' +
      'prestado! Estão de parabéns pelo excelente atendimento!',
  },
];

export const NAVIGATION = [
  { href: '/servicos', label: 'Serviços' },
  { href: '/especialidades', label: 'Especialidades' },
  { href: '/blog', label: 'Blog' },
  { href: '/glossario', label: 'Glossário' },
  { href: '/sobre', label: 'Sobre' },
  { href: '/contato', label: 'Contato' },
] as const;
