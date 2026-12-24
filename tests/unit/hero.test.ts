import { describe, expect, it } from 'vitest';
import { countdownText, daysUntil, splitTitle } from '@/lib/site/hero';

describe('banner da home', () => {
  it('conta os dias pelo calendário de Campo Grande', () => {
    // 22h do dia 24 em Campo Grande já é dia 25 em UTC.
    expect(daysUntil('2027-03-01', new Date('2026-12-25T02:00:00Z'))).toBe(67);
    expect(daysUntil('2027-03-01', new Date('2027-03-01T12:00:00Z'))).toBe(0);
    expect(daysUntil('2027-03-01', new Date('2027-03-02T12:00:00Z'))).toBe(-1);
    expect(daysUntil('')).toBeNull();
    expect(daysUntil('2027-13-40')).toBeNull();
  });

  it('escreve a contagem', () => {
    expect([67, 1, 0].map(countdownText)).toEqual(['Faltam 67 dias', 'Falta 1 dia', 'É hoje']);
  });

  it('separa o destaque, sem diferenciar maiúsculas e levando a pontuação', () => {
    expect(splitTitle('Reforma tributária: sua empresa está pronta?', 'reforma Tributária')).toEqual({ before: '', mark: 'Reforma tributária:', after: ' sua empresa está pronta?' });
    expect(splitTitle('Pague menos imposto', 'menos')).toEqual({ before: 'Pague ', mark: 'menos', after: ' imposto' });
    expect(splitTitle('Título', 'outro')).toEqual({ before: 'Título', mark: '', after: '' });
    expect(splitTitle('', '')).toEqual({ before: '', mark: '', after: '' });
  });

  it('sem destaque escolhido, usa a última frase', () => {
    expect(splitTitle('Começa em março. Sua empresa está pronta?', '')).toEqual({ before: 'Começa em março. ', mark: 'Sua empresa está pronta?', after: '' });
  });
});
