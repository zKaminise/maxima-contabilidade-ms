import { describe, expect, it } from 'vitest';
import { composeReview, outdatedReason, reviewSituation, reviewText } from '@/lib/content/review';

describe('situação da revisão', () => {
  it('separa revisar de pode excluir', () => {
    expect(reviewSituation(false, 'PODE EXCLUIR\n- x')).toBe('ok');
    expect(reviewSituation(true, null)).toBe('revisar');
    expect(reviewSituation(true, 'REVISAR\n- x')).toBe('revisar');
    expect(reviewSituation(true, 'PODE EXCLUIR\n- x')).toBe('excluir');
  });

  it('mostra a observação sem a marca e grava de volta', () => {
    expect(reviewText('PODE EXCLUIR\n- motivo')).toBe('- motivo');
    expect(reviewText('REVISAR\n- motivo')).toBe('- motivo');
    expect(reviewText(null)).toBe('');
    const saved = composeReview('excluir', '- motivo ');
    expect(reviewSituation(saved.review_pending, saved.review_notes)).toBe('excluir');
    expect(reviewText(saved.review_notes)).toBe('- motivo ');
    expect(composeReview('ok', 'nota')).toEqual({ review_pending: false, review_notes: 'nota' });
  });
});

describe('outdatedReason', () => {
  const now = new Date('2026-12-24T12:00:00Z');
  const base = { title: 'Receita Saúde', published_at: '2026-12-05', original_published_at: null, last_reviewed_at: null };
  it('avisa por idade e por ano no título', () => {
    expect(outdatedReason(base, now)).toBeNull();
    expect(outdatedReason({ ...base, original_published_at: '2025-02-25' }, now)).toBe('publicado há 21 meses');
    expect(outdatedReason({ ...base, title: 'Imposto de Renda 2025' }, now)).toBe('fala de 2025 no título');
    expect(outdatedReason({ ...base, title: 'Imposto de Renda 2026' }, now)).toBeNull();
  });
  it('uma revisão recente tira o aviso', () => {
    expect(outdatedReason({ ...base, title: 'Imposto de Renda 2025', last_reviewed_at: '2026-10-01' }, now)).toBeNull();
  });
});
