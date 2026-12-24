import { normalizeForSearch } from './text';

/**
 * Fotos de capa do blog, em public/images/capas (origem e licença em docs/banners.md).
 * Nenhum artigo fica sem imagem: o robô escolhe uma daqui e, em artigo sem capa, o site mostra a que
 * mais combina com o título. `words` são começos de palavra, sem acento; hífen junta palavras seguidas e ponto no fim pede a palavra inteira.
 */
export const COVERS = [
  { id: 'reais-notas', alt: 'Notas de cem reais', about: 'notas de cem reais: salário, dinheiro, pagamentos', words: 'salari abono 13 decimo pagamento dinheiro valor. renda beneficio', bytes: 80468 },
  { id: 'reais-leque', alt: 'Notas de cem reais abertas em leque', about: 'leque de notas de cem reais: abono, saque, restituição, dinheiro a receber', words: 'abono saque sacar pis. pasep fgts restituicao receber dinheiro precatorio', bytes: 138850 },
  { id: 'moeda-real', alt: 'Moeda de um real sobre uma nota de dez reais', about: 'moeda de um real sobre notas: contribuição, reajuste, salário mínimo', words: 'contribuicao reajuste salario-minimo inss valor. sobe aumento guia. das.', bytes: 43986 },
  { id: 'reais-moeda', alt: 'Moeda de um real e notas de dez e de cem reais', about: 'moeda e notas de real: crédito, juros, dívidas, perdão de dívida', words: 'credito emprestimo juros selic divida perdao parcelamento refis pronampe financiamento', bytes: 121464 },
  { id: 'lojista-roupas', alt: 'Dona de uma loja de roupas sorrindo entre as araras', about: 'dona de loja de roupas: MEI, comércio, pequeno negócio', words: 'mei. microempreendedor comerci loja varejo pequen empreendedor', bytes: 138570 },
  { id: 'lojista', alt: 'Dono de uma loja de braços cruzados', about: 'dono de loja: pequena empresa, comércio, Simples Nacional', words: 'simples-nacional microempresa pequena-empresa comerci loja varejo empresari', bytes: 106438 },
  { id: 'cabeleireira', alt: 'Cabeleireira secando o cabelo de uma cliente', about: 'cabeleireira atendendo: MEI, autônomos, prestação de serviço', words: 'mei. autonom microempreendedor servico salao beleza prestador', bytes: 112328 },
  { id: 'costureira', alt: 'Costureira falando ao telefone em seu ateliê, com o computador na mesa', about: 'costureira no ateliê: MEI, autônomos, empreendedoras', words: 'mei. autonom microempreendedor empreendedor mulher artesa atelie', bytes: 62708 },
  { id: 'cafeteria', alt: 'Dois atendentes de avental no caixa de uma cafeteria', about: 'atendentes no caixa: bares, restaurantes, pequenas empresas, contratação', words: 'restaurante bar. alimentacao cafe. pequen contrata funcionari gorjeta empresa', bytes: 70832 },
  { id: 'calculadora-caneta', alt: 'Calculadora e caneta sobre um caderno com anotações', about: 'calculadora e caneta: cálculo de impostos, alíquotas', words: 'imposto tribut aliquota calculo cbs ibs iss. icms taxa', bytes: 45064 },
  { id: 'calculo-mesa', alt: 'Pessoa fazendo contas em uma calculadora sobre a mesa', about: 'pessoa fazendo contas: impostos, orçamento, custos', words: 'imposto tribut calculo conta custo orcamento reforma-tributaria simples-nacional', bytes: 47424 },
  { id: 'reuniao-anotacoes', alt: 'Duas pessoas fazendo anotações ao lado de um computador', about: 'duas pessoas anotando: planejamento, dúvidas, orientação', words: 'planejamento duvida orienta guia. curso prepar mudanca', bytes: 62174 },
  { id: 'graficos-laptop', alt: 'Pessoa trabalhando em um computador com gráficos na tela', about: 'gráficos no computador: gestão, economia, resultados, sistemas', words: 'grafico gestao economia resultado sistema dados indicador pib inflacao mercado', bytes: 54076 },
  { id: 'grafico-papel', alt: 'Homem mostrando um gráfico impresso ao lado do computador', about: 'homem com gráfico: planejamento tributário, análise, resultados', words: 'planejamento analise resultado reducao reduzir reforma-tributaria empresa crescimento', bytes: 50338 },
  { id: 'empresario-preocupado', alt: 'Empresário ao telefone, preocupado, diante do computador', about: 'empresário preocupado: multas, atrasos, cobranças, malha fina, golpes', words: 'multa atraso cobranca malha irregular fiscaliza golpe alerta exclus debito notifica', bytes: 39454 },
  { id: 'medica-paciente', alt: 'Médica mostrando um exame a um paciente em um tablet', about: 'médica com paciente: profissionais da saúde, clínicas', words: 'saude medic clinica paciente consulta receita-saude hospital', bytes: 54170 },
  { id: 'medico-consultorio', alt: 'Médico sorrindo em seu consultório', about: 'médico no consultório: profissionais da saúde, dentistas, psicólogos', words: 'saude medic dentista psicolog consultorio clinica carne-leao', bytes: 52826 },
  { id: 'medico-computador', alt: 'Médico digitando no computador do consultório', about: 'médico no computador: Receita Saúde, recibos eletrônicos', words: 'saude medic receita-saude recibo clinica prontuario', bytes: 51056 },
  { id: 'trator-plantio', alt: 'Trator trabalhando no campo em um dia de sol', about: 'trator no campo: produtor rural, safra', words: 'rural agro produtor safra fazenda campo itr. funrural agricol', bytes: 274054 },
  { id: 'lavoura', alt: 'Lavoura vista do alto, com um trator ao fundo', about: 'lavoura vista do alto: agro, terras, ITR', words: 'rural agro lavoura terra itr. fazenda agricol plantio imovel-rural', bytes: 181420 },
  { id: 'trator-frente', alt: 'Trator de frente preparando a terra ao entardecer', about: 'trator de frente: máquinas agrícolas, crédito rural', words: 'rural agro trator maquina credito-rural plano-safra pecuari agricol', bytes: 99364 },
  { id: 'documentos-mesa', alt: 'Duas pessoas conferindo documentos sobre a mesa', about: 'pessoas conferindo documentos: declarações, Imposto de Renda, formulários', words: 'declara imposto-de-renda irpf documento formulario dirf cadastro certidao', bytes: 47148 },
  { id: 'assinatura', alt: 'Mão assinando um documento', about: 'mão assinando documento: contratos, estatuto, abertura de empresa', words: 'contrato assina abertura abrir-empresa registro estatuto formaliza lei. sancion', bytes: 36816 },
  { id: 'aperto-de-maos', alt: 'Duas pessoas apertando as mãos sobre documentos', about: 'aperto de mãos: acordos, sociedade, contratos', words: 'acordo socio sociedade parceria contrato negocia fusao', bytes: 44030 },
  { id: 'contrato-reuniao', alt: 'Três pessoas em reunião, uma delas assinando um contrato', about: 'reunião com assinatura: sócios, contratação, diretoria', words: 'socio reuniao diretoria contrata contrato empresa sindicato assembleia', bytes: 53740 },
  { id: 'agenda', alt: 'Agenda aberta com os dias do mês', about: 'agenda aberta: prazos, calendário, vencimentos, feriados', words: 'prazo calendario vencimento data. feriado prorroga adia ate-dia agenda', bytes: 33506 },
  { id: 'agenda-cafe', alt: 'Calendário aberto na mesa ao lado de uma xícara de café', about: 'calendário e café: prazos, organização, fim de ano', words: 'prazo calendario vencimento organiza ano. adia agenda ferias', bytes: 48490 },
  { id: 'operario', alt: 'Homem trabalhando entre as máquinas de uma fábrica', about: 'operário entre máquinas: indústria, emprego, IPI', words: 'industri fabrica emprego ipi. trabalhador produca', bytes: 128796 },
  { id: 'deposito-equipe', alt: 'Equipe trabalhando em um depósito com caixas', about: 'equipe em depósito: funcionários, folha, contratação', words: 'funcionari folha emprego trabalh contrata equipe caged esocial clt jornada', bytes: 113328 },
  { id: 'trabalhador-epi', alt: 'Trabalhador de capacete e luva em uma indústria', about: 'trabalhador com capacete e luva: segurança do trabalho, direitos', words: 'trabalh seguranca epi direito insalubr acidente norma nr. clt', bytes: 95508 },
  { id: 'maquininha', alt: 'Maquininha de cartão com o comprovante impresso', about: 'maquininha com comprovante: notas fiscais, vendas, cupom', words: 'nota-fiscal nfs nfe nfce cupom venda comprovante maquininha emissao emitir', bytes: 26218 },
  { id: 'pagamento-cartao', alt: 'Cliente pagando com cartão em uma maquininha', about: 'pagamento com cartão: vendas, consumo, split payment', words: 'venda pagamento cartao consum split cliente maquininha comerci', bytes: 42056 },
  { id: 'pagamento-celular', alt: 'Pagamento por aproximação com o celular', about: 'pagamento pelo celular: Pix, bancos digitais', words: 'pix. pagamento celular banco digital transferencia fintech', bytes: 35110 },
  { id: 'martelo', alt: 'Martelo de juiz sobre uma mesa escura', about: 'martelo de juiz: decisões da Justiça, STF, julgamentos', words: 'stf stj justica julga decisao tribunal supremo processo judicial acordo', bytes: 27024 },
  { id: 'justica', alt: 'Estátua da Justiça ao lado de um martelo e de um livro aberto', about: 'estátua da Justiça: leis, novas regras, direitos', words: 'lei. justica direito regra. stf decreto norma legisla congresso sancion', bytes: 39562 },
  { id: 'igreja', alt: 'Bancos de madeira dentro de uma igreja', about: 'interior de igreja: igrejas, associações, terceiro setor', words: 'igreja religios templo terceiro-setor associac entidade imunidade ong sindicato', bytes: 131952 },
  { id: 'idosos-contas', alt: 'Casal de idosos conferindo contas em casa', about: 'casal de idosos com contas: aposentadoria, INSS, benefícios', words: 'aposenta inss previdencia beneficio pensao idoso bpc', bytes: 131780 },
  { id: 'idosos-celular', alt: 'Casal de idosos consultando o celular em casa', about: 'casal de idosos no celular: consulta de benefícios, Meu INSS, prova de vida', words: 'aposenta inss previdencia prova-de-vida pensao idoso consulta meu-inss', bytes: 85406 },
  { id: 'estoque', alt: 'Corredor de um depósito com caixas até o teto', about: 'depósito cheio de caixas: estoque, atacado, importação', words: 'estoque atacado importa exporta mercadoria icms distribui logistica', bytes: 163218 },
  { id: 'caminhao', alt: 'Caminhão branco parado diante de um depósito', about: 'caminhão: transporte, frete, entregas', words: 'transporte frete caminh entrega logistica motorista cte. combustivel', bytes: 99068 },
  { id: 'celular', alt: 'Pessoa digitando no celular', about: 'pessoa no celular: aplicativos, gov.br, serviços digitais, consulta', words: 'aplicativo app. gov-br digital consulta portal acesso senha online internet', bytes: 29396 },
] as const satisfies readonly { id: string; alt: string; about: string; words: string; bytes: number }[];

export type Cover = (typeof COVERS)[number];
export const COVER_WIDTH = 1600;
export const COVER_HEIGHT = 1000;

/** Para assunto que não bate com nenhuma palavra. */
const GENERIC = new Set<string>(['reuniao-anotacoes', 'graficos-laptop', 'grafico-papel', 'calculo-mesa', 'documentos-mesa']);

export const coverUrl = (id: string) => `/images/capas/${id}.webp`;

const plain = (s: string) => ` ${normalizeForSearch(s).replace(/[^a-z0-9]+/g, ' ')} `;
const MATCHERS = COVERS.map((cover) => ({ cover, words: cover.words.split(' ').map((w) => ` ${w.replaceAll('-', ' ').replace('.', ' ')}`) }));

function hash(text: string) {
  let h = 7;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** A capa que mais combina com o artigo. O mesmo artigo recebe sempre a mesma; `avoid` evita fotos já usadas. */
export function pickCover(article: { slug: string; title: string; excerpt?: string | null; category?: string | null }, avoid: ReadonlySet<string> = new Set()): Cover {
  const title = plain(article.title);
  const rest = plain(`${article.category ?? ''} ${article.excerpt ?? ''}`);
  const free = MATCHERS.filter((m) => !avoid.has(m.cover.id));
  const scored = (free.length ? free : MATCHERS).map((m) => ({
    cover: m.cover,
    score: m.words.reduce((n, w) => n + (title.includes(w) ? 3 : 0) + (rest.includes(w) ? 1 : 0), 0),
  }));
  const best = Math.max(...scored.map((s) => s.score));
  const close = best > 0 ? scored.filter((s) => s.score >= best * 0.75) : scored.filter((s) => GENERIC.has(s.cover.id));
  const options = close.length ? close : scored;
  return options[hash(article.slug) % options.length].cover;
}

/** A escolha da IA, se existir na lista e estiver livre; senão, a do título. */
export function chooseCover(suggested: string | undefined, article: Parameters<typeof pickCover>[0], used: ReadonlySet<string>): Cover {
  const cover = COVERS.find((c) => c.id === suggested?.trim());
  return cover && !used.has(cover.id) ? cover : pickCover(article, used);
}
