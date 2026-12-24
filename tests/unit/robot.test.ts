import { describe, expect, it, vi } from 'vitest';
import { COVERS } from '@/lib/content/covers';
import type { Writer } from '@/lib/robot/ai';
import { checkDraft, clip, copiedPassage, toArticleData, unsupportedNumbers, type Draft } from '@/lib/robot/article';
import type { CoverLibrary } from '@/lib/robot/covers';
import { runRobot } from '@/lib/robot/run';
import { htmlToText, parseFeed, SOURCES, type NewsItem } from '@/lib/robot/sources';

const NOW = new Date('2026-12-24T18:00:00Z');
const receita = SOURCES[0];
const sebrae = SOURCES.find((s) => s.name === 'Agência Sebrae')!;

const item = (n: number, over: Partial<NewsItem> = {}): NewsItem => ({
  url: `https://agenciasebrae.com.br/n${n}/`,
  title: `Notícia ${n}`,
  source: 'Agência Sebrae',
  publishedAt: '2026-12-24T12:00:00.000Z',
  summary: 'Resumo',
  text: 'Texto da notícia. '.repeat(60),
  ...over,
});

const draft = (over: Partial<Draft> = {}): Draft => ({
  title: 'MEI paga R$ 87,15 em 2027',
  excerpt: 'O valor muda em janeiro.',
  seo_title: '',
  seo_description: '',
  blocks: [
    { type: 'paragrafo', text: 'A contribuição sobe com o salário mínimo.', items: [] },
    { type: 'titulo', text: 'O que fazer', items: [] },
    { type: 'lista', text: '', items: ['Emitir a guia nova', ' '] },
  ],
  ...over,
});

describe('leitura das fontes', () => {
  it('lê RSS 2.0 com texto completo e remove parâmetros de rastreio', () => {
    const xml = `<rss xmlns:content="c"><channel><item><title>MEI &amp; INSS</title><link>https://agenciasebrae.com.br/a/?utm=1#x</link>
      <pubDate>Thu, 24 Dec 2026 16:01:10 +0000</pubDate><description>curto</description>
      <content:encoded><![CDATA[<p>Primeiro.</p><script>alert(1)</script><p>Segundo.</p>]]></content:encoded></item></channel></rss>`;
    expect(parseFeed(xml, sebrae, NOW)).toEqual([
      { url: 'https://agenciasebrae.com.br/a/', title: 'MEI & INSS', source: 'Agência Sebrae', publishedAt: '2026-12-24T16:01:10.000Z', summary: 'Primeiro. Segundo.', text: 'Primeiro.\nSegundo.' },
    ]);
  });

  it('lê RSS 1.0 (Receita) e descarta notícia velha, sem data ou de outro site', () => {
    const entry = (link: string, date: string) => `<item><title>T</title><link>${link}</link><description>d</description><dc:date>${date}</dc:date></item>`;
    const xml = `<rdf:RDF xmlns:rdf="r" xmlns:dc="d">${entry('https://www.gov.br/receitafederal/ok', '2026-12-23T18:07:35Z')}${entry('https://www.gov.br/velha', '2026-11-01T00:00:00Z')}${entry('https://www.gov.br/sem-data', '')}${entry('https://golpe.com/x', '2026-12-23T18:07:35Z')}${entry('javascript:alert(1)', '2026-12-23T18:07:35Z')}</rdf:RDF>`;
    expect(parseFeed(xml, receita, NOW).map((i) => i.url)).toEqual(['https://www.gov.br/receitafederal/ok']);
  });

  it('tira o bloco de notícias relacionadas', () => {
    expect(htmlToText('<p>Fato.</p><h3>Notícias relacionadas:</h3><ul><li>Outra</li></ul><p>Fim.</p>')).toBe('Fato.\nFim.');
  });
});

describe('conferência do texto', () => {
  it('aceita o mesmo número escrito de outro jeito e datas por extenso', () => {
    expect(unsupportedNumbers('R$ 1.743 e R$ 87,15 em 01/03/2027', 'passa para R$ 1.743,00; parcela de R$ 87,15 a partir de 1º de março de 2027')).toEqual([]);
  });

  it('acusa valor, percentual e prazo que não estão na notícia', () => {
    expect(unsupportedNumbers('multa de 20% até dia 15, no valor de R$ 1.500,50', 'há multa')).toEqual(['20', '15', '1.500,50']);
  });

  it('acusa trecho copiado e aceita texto próprio', () => {
    const source = 'Os microempreendedores individuais terão um novo valor de contribuição mensal à Previdência Social a partir de janeiro, conforme anúncio feito ontem pelo governo.';
    expect(copiedPassage(`Atenção: ${source}`, source)).toContain('microempreendedores individuais terao um novo valor');
    expect(copiedPassage('A guia mensal do MEI muda de valor em janeiro.', source)).toBe('');
  });

  it('não acusa cópia por causa de nomes oficiais e valores', () => {
    expect(copiedPassage('Adia a cobrança da Contribuição sobre Bens e Serviços (CBS), do Imposto sobre Bens e Serviços (IBS) e do Imposto Seletivo (IS).', 'Foi adiada a cobrança da Contribuição sobre Bens e Serviços (CBS), do Imposto sobre Bens e Serviços (IBS) e do Imposto Seletivo (IS).')).toBe('');
    expect(copiedPassage('A parcela sobe de R$ 81,05 para R$ 87,15, um acréscimo de R$ 6,10 por mês.', 'O valor vai de R$ 81,05 para R$ 87,15, um acréscimo de R$ 6,10.')).toBe('');
  });

  it('junta os problemas em frases curtas', () => {
    expect(checkDraft(draft(), 'A parcela é de R$ 87,15 em 2027')).toEqual([]);
    expect(checkDraft(draft({ excerpt: 'Sobe 7,5%.' }), 'A parcela é de R$ 87,15 em 2027')).toEqual(['números que não estão na notícia: 7,5']);
  });
});

describe('montagem do artigo', () => {
  it('monta blocos, cita a fonte com link e respeita os limites do banco', () => {
    const data = toArticleData(draft({ title: 'Palavra '.repeat(40), seo_description: 'x '.repeat(200) }), item(1), 'cat', NOW);
    expect(data.title.length).toBeLessThanOrEqual(140);
    expect(data.seo_title.length).toBeLessThanOrEqual(60);
    expect(data.seo_description.length).toBeLessThanOrEqual(160);
    expect(data.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(data.content_json.content.map((n) => n.type)).toEqual(['paragraph', 'heading', 'bulletList', 'paragraph']);
    expect(data.content_json.content[2].content).toHaveLength(1);
    expect(JSON.stringify(data.content_json.content[3])).toContain('https://agenciasebrae.com.br/n1/');
    expect(data.references).toEqual([{ title: 'Notícia 1', url: 'https://agenciasebrae.com.br/n1/', institution: 'Agência Sebrae', accessed_at: '2026-12-24', published_at: '2026-12-24' }]);
  });

  it('não deixa marcação da IA virar formatação', () => {
    const data = toArticleData(draft({ blocks: [{ type: 'paragrafo', text: '**Atenção** <a href="x">clique</a>', items: [] }] }), item(1), null, NOW);
    expect(data.content_json.content[0].content).toEqual([{ type: 'text', text: 'Atenção <a href="x">clique</a>' }]);
  });

  it('não perde lista que veio dentro de um parágrafo', () => {
    const blocks: Draft['blocks'] = [{ type: 'paragrafo', text: 'Os requisitos são:', items: ['Ter cadastro', 'Ter renda'] }];
    const data = toArticleData(draft({ blocks }), item(1), null, NOW);
    expect(data.content_json.content.map((n) => n.type)).toEqual(['paragraph', 'bulletList', 'paragraph']);
    expect(checkDraft(draft({ blocks }), '87,15 2027')).toEqual([]);
  });

  it('acusa lista faltando e menção à notícia', () => {
    const blocks: Draft['blocks'] = [{ type: 'paragrafo', text: 'Segundo a notícia, os requisitos são:', items: [] }, { type: 'paragrafo', text: 'Fim.', items: [] }];
    expect(checkDraft(draft({ blocks }), '87,15 2027')).toHaveLength(2);
  });

  it('não começa com subtítulo', () => {
    const data = toArticleData(draft({ blocks: [{ type: 'titulo', text: 'O que mudou', items: [] }, ...draft().blocks] }), item(1), null, NOW);
    expect(data.content_json.content[0].type).toBe('paragraph');
  });

  it('corta em palavra inteira', () => {
    expect(clip('uma frase comprida, demais', 20)).toBe('uma frase comprida…');
  });
});

describe('busca', () => {
  function setup(start: Record<string, unknown>, writer: Partial<Writer> = {}, covers: CoverLibrary = { ids: new Map(), recent: [] }) {
    const calls: { name: string; args: Record<string, unknown> }[] = [];
    let saved = 0;
    const db = {
      rpc: vi.fn(async (name: string, args: Record<string, unknown>) => {
        calls.push({ name, args });
        if (name === 'blog_robot_start') return { data: { run_id: 1, remaining: 2, known_urls: [], recent_titles: [], categories: [{ id: 'c1', name: 'MEI', slug: 'mei', description: null }], ...start }, error: null };
        if (name === 'blog_robot_save') return { data: ++saved > Number(start.limit ?? 99) ? { saved: false, reason: 'limite' } : { saved: true, published: start.auto === true && !args.p_note }, error: null };
        return { data: null, error: null };
      }),
    };
    const w = {
      usage: { input: 10, output: 5 },
      pick: vi.fn(async (items: NewsItem[]) => items.map((i, n) => ({ url: i.url, relevant: n < 4, category: 'mei', score: 5, reason: 'fora do assunto' }))),
      write: vi.fn(async () => ({ draft: draft(), problems: [] as string[] })),
      ...writer,
    };
    const io = { fetchNews: async () => ({ items: [1, 2, 3, 4, 5].map((n) => item(n)), failed: [] }), fetchFullText: async (i: NewsItem) => i.text, loadCovers: async () => covers, now: () => NOW };
    const run = () => runRobot({ db: db as never, secret: 's', writer: w as unknown as Writer, origin: 'agenda' }, io);
    return { run, calls, w, named: (n: string) => calls.filter((c) => c.name === n) };
  }

  it('escreve só até o que falta para o limite do dia', async () => {
    const t = setup({ remaining: 2 });
    expect(await t.run()).toMatchObject({ created: 2, published: 0, failed: false, message: '2 artigos escritos.' });
    expect(t.w.write).toHaveBeenCalledTimes(2);
    expect(t.named('blog_robot_save')[0].args.p_data).toMatchObject({ category_id: 'c1' });
    expect(t.named('blog_robot_skip')).toHaveLength(1);
  });

  it('para sem gastar IA quando está desligado, no limite ou ocupado', async () => {
    for (const stop of ['desligado', 'limite', 'ocupado', 'fila']) {
      const t = setup({ stop });
      expect((await t.run()).created).toBe(0);
      expect(t.w.pick).not.toHaveBeenCalled();
      expect(t.calls).toHaveLength(1);
    }
  });

  it('não reavalia notícia conhecida', async () => {
    const t = setup({ known_urls: [1, 2, 3, 4, 5].map((n) => item(n).url) });
    expect(await t.run()).toMatchObject({ created: 0, failed: false });
    expect(t.w.pick).not.toHaveBeenCalled();
  });

  it('troca a notícia que não rendeu artigo pela próxima da fila', async () => {
    let n = 0;
    const t = setup({ remaining: 2 }, { write: vi.fn(async () => (++n === 1 ? { refused: 'pouca informação' } : { draft: draft(), problems: [] })) });
    expect(await t.run()).toMatchObject({ created: 2 });
    expect(t.w.write).toHaveBeenCalledTimes(3);
  });

  it('manda o aviso junto, para o banco segurar a publicação automática', async () => {
    const t = setup({ remaining: 1, auto: true }, { write: vi.fn(async () => ({ draft: draft(), problems: ['números que não estão na notícia: 20'] })) });
    expect(await t.run()).toMatchObject({ created: 1, published: 0 });
    expect(t.named('blog_robot_save')[0].args.p_note).toBe('Confira antes de publicar: números que não estão na notícia: 20.');
  });

  it('todo artigo sai com capa, sem repetir foto entre os artigos', async () => {
    const ids = new Map(COVERS.map((c) => [c.id as string, `midia-${c.id}`]));
    const t = setup({ remaining: 3 }, { write: vi.fn(async () => ({ draft: draft({ capa: 'cabeleireira' }), problems: [] })) }, { ids, recent: ['lojista'] });
    await t.run();
    const covers = t.named('blog_robot_save').map((c) => (c.args.p_data as { cover_image_id: string }).cover_image_id);
    expect(covers).toContain('midia-cabeleireira');
    expect(covers.every(Boolean)).toBe(true);
    expect(new Set(covers).size).toBe(3);
    expect(covers).not.toContain('midia-lojista');
  });

  it('sem as fotos na biblioteca, salva do mesmo jeito', async () => {
    const t = setup({ remaining: 1 });
    expect(await t.run()).toMatchObject({ created: 1, failed: false });
    expect(t.named('blog_robot_save')[0].args.p_data).not.toHaveProperty('cover_image_id');
  });

  it('erro inesperado fecha a busca com mensagem simples', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const t = setup({}, { pick: vi.fn(async () => Promise.reject(new Error('detalhe interno'))) });
    const r = await t.run();
    expect(r.failed).toBe(true);
    expect(r.message).not.toContain('detalhe interno');
    expect(t.named('blog_robot_finish')[0].args.p_result).toMatchObject({ failed: true });
    log.mockRestore();
  });
});
