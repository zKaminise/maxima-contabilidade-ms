import { describe, expect, it } from 'vitest';
import { buildToc, countWords, definitionOrFirstParagraph, docToPlainText, readingMinutes, summarize } from '@/lib/content/analysis';
import type { Doc } from '@/lib/content/types';

const doc: Doc = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Quem precisa declarar' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Pessoas com rendimentos tributáveis.' }] },
    { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'Quem precisa declarar' }] },
  ],
};

describe('análise de conteúdo', () => {
  it('extrai o texto puro', () => {
    const text = docToPlainText(doc);
    expect(text).toContain('Quem precisa declarar');
    expect(text).toContain('Pessoas com rendimentos tributáveis.');
  });
  it('conta palavras e calcula o tempo de leitura (mínimo de 1 minuto)', () => {
    expect(countWords('um dois  três')).toBe(3);
    expect(readingMinutes('palavra')).toBe(1);
    expect(readingMinutes('palavra '.repeat(1000))).toBe(5);
  });
  it('gera sumário com ids únicos', () => {
    const toc = buildToc(doc);
    expect(toc).toHaveLength(2);
    expect(toc[0].id).not.toBe(toc[1].id);
    expect(toc.map((t) => t.level)).toEqual([2, 3]);
  });
  it('resume sem cortar no meio da palavra', () => {
    const s = summarize('A contabilidade organiza as finanças da empresa e ajuda a pagar menos impostos dentro da lei.', 40);
    expect(s.length).toBeLessThanOrEqual(41);
    expect(s.endsWith('…')).toBe(true);
  });
  it('prefere terminar numa frase completa', () => {
    const text =
      'O Simples Nacional é um regime tributário para micro e pequenas empresas. Ele unifica vários impostos em uma única guia, o que reduz a burocracia do empreendedor.';
    expect(summarize(text, 120)).toBe('O Simples Nacional é um regime tributário para micro e pequenas empresas.');
  });
  it('não corta em abreviação seguida de número nem em frase curta demais', () => {
    const text = 'Segundo a regra prevista no art. 5 da lei, a empresa deve manter os livros contábeis organizados por cinco anos.';
    expect(summarize(text, 60).endsWith('…')).toBe(true);
    expect(summarize('Sim. ' + 'a'.repeat(10) + ' palavra '.repeat(30), 160).endsWith('…')).toBe(true);
  });
});

describe('definitionOrFirstParagraph', () => {
  const body = 'O MEI é uma categoria empresarial criada para formalizar pequenos negócios no Brasil.';
  const term: Doc = {
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'O que é MEI?' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'Curto.' }] },
      { type: 'paragraph', content: [{ type: 'text', text: body }] },
    ],
  };
  it('mantém o resumo que já explica o termo', () => {
    expect(definitionOrFirstParagraph('Regime para pequenos negócios.', term)).toBe('Regime para pequenos negócios.');
  });
  it('troca a pergunta ou o título solto pelo primeiro parágrafo do verbete', () => {
    expect(definitionOrFirstParagraph('O que é MEI?', term)).toBe(body);
    expect(definitionOrFirstParagraph('Entendendo o MEI', term)).toBe(body);
  });
  it('sem parágrafo aproveitável, devolve o resumo original', () => {
    expect(definitionOrFirstParagraph('O que é MEI?', { type: 'doc', content: [] })).toBe('O que é MEI?');
  });
});
