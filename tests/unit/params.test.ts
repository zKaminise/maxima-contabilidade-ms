import { describe, expect, it } from 'vitest';
import { buildQuery, pageParam, stringParam } from '@/lib/site/params';

describe('parâmetros de URL', () => {
  it('normaliza texto de busca e limita o tamanho', () => {
    expect(stringParam(['  imposto   de renda ', 'x'])).toBe('imposto de renda');
    expect(stringParam('a'.repeat(200), 10)).toHaveLength(10);
    expect(stringParam(undefined)).toBe('');
  });
  it('aceita só páginas inteiras positivas', () => {
    expect(pageParam('3')).toBe(3);
    expect(pageParam('-1')).toBe(1);
    expect(pageParam('abc')).toBe(1);
    expect(pageParam('99999')).toBe(500);
  });
  it('monta a query omitindo vazios e a página 1', () => {
    expect(buildQuery({ busca: 'mei', pagina: 1, letra: '' })).toBe('?busca=mei');
    expect(buildQuery({ pagina: 2 })).toBe('?pagina=2');
    expect(buildQuery({})).toBe('');
  });
});
