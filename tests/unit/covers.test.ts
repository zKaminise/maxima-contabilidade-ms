import { statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { chooseCover, COVERS, coverUrl, pickCover } from '@/lib/content/covers';

const pick = (title: string, excerpt = '') => pickCover({ slug: title.toLowerCase(), title, excerpt }).id;

describe('capas do blog', () => {
  it('toda foto da lista existe, com descrição e tamanho certos', () => {
    expect(new Set(COVERS.map((c) => c.id)).size).toBe(COVERS.length);
    for (const c of COVERS) {
      expect(statSync(`public${coverUrl(c.id)}`).size, c.id).toBe(c.bytes);
      expect(c.alt.length, c.id).toBeGreaterThan(10);
    }
  });

  it('escolhe pelo assunto', () => {
    expect(['trator-plantio', 'lavoura', 'trator-frente']).toContain(pick('Produtor rural: o que muda na safra'));
    expect(['medica-paciente', 'medico-consultorio', 'medico-computador']).toContain(pick('Receita Saúde: como médicos emitem o recibo'));
    expect(['martelo', 'justica']).toContain(pick('STF julga cobrança e decisão sai em março'));
    expect(['reais-notas', 'reais-leque']).toContain(pick('Abono salarial: quem ainda não sacou'));
    expect(['lojista-roupas', 'cabeleireira', 'costureira']).toContain(pick('MEI tem novas regras em 2027'));
  });

  it('não confunde "meio" com MEI', () => {
    expect(['lojista-roupas', 'cabeleireira', 'costureira']).not.toContain(pick('Aviso por meio do portal'));
  });

  it('assunto desconhecido também tem capa, sempre a mesma', () => {
    expect(pick('Xyz')).toBe(pick('Xyz'));
    expect(pick('Xyz')).toBeTruthy();
  });

  it('usa a escolha da IA só quando ela existe e está livre', () => {
    const article = { slug: 'a', title: 'MEI' };
    expect(chooseCover('igreja', article, new Set()).id).toBe('igreja');
    expect(chooseCover('igreja', article, new Set(['igreja'])).id).not.toBe('igreja');
    expect(chooseCover('../../segredo', article, new Set()).id).not.toContain('..');
    expect(chooseCover(undefined, article, new Set(COVERS.map((c) => c.id))).id).toBeTruthy();
  });
});
