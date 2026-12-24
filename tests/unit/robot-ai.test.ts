import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWriter } from '@/lib/robot/ai';
import type { NewsItem } from '@/lib/robot/sources';

const item: NewsItem = { url: 'https://cfc.org.br/a', title: 'T', source: 'CFC', publishedAt: '2026-12-24T12:00:00.000Z', summary: 's', text: 't' };

function answer(status: number, type: string, message: string) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ type: 'error', error: { type, message } }), { status, headers: { 'content-type': 'application/json', 'x-should-retry': 'false' } })));
}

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
