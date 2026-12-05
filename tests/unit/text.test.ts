import { describe, expect, it } from 'vitest';
import { canonicalTermFromTitle, letterForTerm, normalizeForSearch, slugify, SLUG_PATTERN } from '@/lib/content/text';

describe('slugify', () => {
  it('remove acentos, pontuação e espaços', () => {
    expect(slugify('Imposto de Renda 2026: quem precisa declarar?')).toBe('imposto-de-renda-2026-quem-precisa-declarar');
    expect(slugify('Pró-labore & distribuição de lucros')).toBe('pro-labore-e-distribuicao-de-lucros');
  });
  it('gera sempre um slug válido', () => {
    for (const t of ['  Ação   social ', 'ICMS-ST', 'Ç', '--x--']) {
      const s = slugify(t);
      if (s) expect(s).toMatch(SLUG_PATTERN);
    }
  });
  it('respeita o tamanho máximo sem terminar em hífen', () => {
    const s = slugify('palavra '.repeat(40), 50);
    expect(s.length).toBeLessThanOrEqual(50);
    expect(s.endsWith('-')).toBe(false);
  });
});

describe('canonicalTermFromTitle', () => {
  it.each([
    ['O que é ativo diferido?', 'Ativo diferido'],
    ['O que são métodos de avaliação patrimonial?', 'Métodos de avaliação patrimonial'],
    ['Qual é a alíquota do Simples Nacional?', 'Alíquota do Simples Nacional'],
    ['Como funciona o MEI?', 'MEI'],
    ['Para que serve a DIRF?', 'DIRF'],
    ['O que significa CNAE?', 'CNAE'],
    ['Pró-labore', 'Pró-labore'],
  ])('%s → %s', (title, expected) => {
    expect(canonicalTermFromTitle(title)).toBe(expected);
  });
});

describe('letterForTerm', () => {
  it('usa a primeira letra sem acento', () => {
    expect(letterForTerm('Ágio')).toBe('A');
    expect(letterForTerm('ética')).toBe('E');
  });
  it('agrupa números e símbolos em #', () => {
    expect(letterForTerm('13º salário')).toBe('#');
    expect(letterForTerm('')).toBe('#');
  });
});

describe('normalizeForSearch', () => {
  it('ignora acentos, maiúsculas e espaços extras', () => {
    expect(normalizeForSearch('  Contribuição   SOCIAL ')).toBe('contribuicao social');
  });
});
