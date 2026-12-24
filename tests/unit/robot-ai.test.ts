import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWriter } from '@/lib/robot/ai';
import type { NewsItem } from '@/lib/robot/sources';

const item: NewsItem = { url: 'https://cfc.org.br/a', title: 'T', source: 'CFC', publishedAt: '2026-12-24T12:00:00.000Z', summary: 's', text: 't' };

function answer(status: number, type: string, message: string) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ type: 'error', error: { type, message } }), { status, headers: { 'content-type': 'application/json', 'x-should-retry': 'false' } })));
}

const reply = (body: unknown) =>
  new Response(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: 'claude-haiku-5-5', stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 }, content: [{ type: 'text', text: JSON.stringify(body) }] }), { status: 200, headers: { 'content-type': 'application/json' } });

afterEach(() => vi.unstubAllGlobals());

describe('erros da IA viram mensagens que a equipe entende', () => {
  it.each([
    [401, 'authentication_error', 'invalid x-api-key', /chave da IA não foi aceita/],
    [400, 'invalid_request_error', 'Your credit balance is too low to access the Anthropic API.', /créditos da IA acabaram/],
    [400, 'invalid_request_error', 'This API key is not scoped to a workspace, so this request must include the anthropic-workspace-id header', /um workspace só/],
    [429, 'rate_limit_error', 'limit', /pedidos demais/],
    [529, 'overloaded_error', 'Overloaded', /fora do ar/],
  ])('%i %s', async (status, type, message, expected) => {
    answer(status, type, message);
    await expect(createWriter('chave-de-teste').pick([item], [], [])).rejects.toThrow(expected);
  });
});

describe('escolha das notícias', () => {
  const items = [0, 1, 2, 3].map((n) => ({ ...item, url: `https://cfc.org.br/${n}`, title: `T${n}` }));
  it('fica com uma notícia por assunto e descarta nota baixa', async () => {
    const answers = [
      { noticias: [3, 5, 4, 2].map((nota, id) => ({ id, relevante: true, categoria: 'mei', nota, motivo: 'm' })) },
      { grupos: [{ assunto: 'Adiamento', ids: [0, 1], melhor: 0, ja_publicado: false }, { assunto: 'Abono', ids: [2], melhor: 2, ja_publicado: true }] },
    ];
    vi.stubGlobal('fetch', vi.fn(async () => reply(answers.shift())));
    const choices = await createWriter('chave-de-teste').pick(items, ['Abono salarial'], []);
    expect(choices.filter((c) => c.relevant).map((c) => c.url)).toEqual(['https://cfc.org.br/0']);
    expect(choices[1].reason).toContain('Mesmo assunto');
    expect(choices[2].reason).toContain('já tem artigo');
  });
});

describe('escrita do artigo', () => {
  const draft = (text: string) => ({ pode_escrever: true, motivo: '', title: 'Guia do MEI', excerpt: 'Resumo', seo_title: 'Guia', seo_description: 'Resumo', capa: 'cabeleireira', blocks: [{ type: 'paragrafo', text, items: [] }] });
  const error = { erros: [{ trecho: 'foi reaberto', explicacao: 'Ainda vai reabrir.' }] };

  it('reescreve quando a segunda leitura aponta erro de fato', async () => {
    const answers = [draft('O sistema foi reaberto.'), error, draft('O sistema será reaberto.'), { erros: [] }];
    const calls = vi.fn<typeof fetch>(async () => reply(answers.shift()));
    vi.stubGlobal('fetch', calls);
    const out = await createWriter('chave-de-teste').write(item, 'O sistema será reaberto.', new Date('2026-12-24T15:00:00Z'), ['lojista']);
    expect(out).toMatchObject({ problems: [], draft: { blocks: [{ text: 'O sistema será reaberto.' }] } });
    expect(String(calls.mock.calls[0][1]?.body)).toContain('Hoje é 24/12/2026');
    expect(String(calls.mock.calls[0][1]?.body)).toContain('Capas recentes: lojista.');
  });

  it('avisa a equipe quando o erro continua', async () => {
    const answers = [draft('O sistema foi reaberto.'), error, draft('O sistema foi reaberto.'), error];
    vi.stubGlobal('fetch', vi.fn(async () => reply(answers.shift())));
    const out = await createWriter('chave-de-teste').write(item, 'O sistema será reaberto.');
    expect(out).toMatchObject({ problems: [expect.stringContaining('Ainda vai reabrir')] });
  });
});
