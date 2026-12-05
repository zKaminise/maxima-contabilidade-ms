import { describe, expect, it } from 'vitest';
import { articleSchema, publishProblems, termSchema } from '@/lib/content/schemas';

const article = { title: 'Imposto de Renda 2026', slug: 'imposto-de-renda-2026', content_json: { type: 'doc', content: [] } };

describe('articleSchema', () => {
  it('aceita um rascunho mínimo e preenche os padrões', () => {
    const r = articleSchema.parse(article);
    expect(r.excerpt).toBe('');
    expect(r.references).toEqual([]);
    expect(r.featured).toBe(false);
  });
  it('recusa slug com acento ou espaço', () => {
    expect(articleSchema.safeParse({ ...article, slug: 'imposto de renda' }).success).toBe(false);
    expect(articleSchema.safeParse({ ...article, slug: 'ação' }).success).toBe(false);
  });
  it('recusa fonte com link que não seja http(s)', () => {
    const r = articleSchema.safeParse({ ...article, references: [{ title: 'Lei', url: 'javascript:alert(1)' }] });
    expect(r.success).toBe(false);
  });
  it('limita o título para o Google a 70 caracteres', () => {
    expect(articleSchema.safeParse({ ...article, seo_title: 'x'.repeat(71) }).success).toBe(false);
  });
});

describe('termSchema', () => {
  const term = { term: 'Pró-labore', title: 'O que é pró-labore?', slug: 'pro-labore', alphabet_letter: 'P', content_json: {} };
  it('aceita um termo válido', () => {
    expect(termSchema.safeParse(term).success).toBe(true);
  });
  it('recusa letra fora de A–Z e #', () => {
    expect(termSchema.safeParse({ ...term, alphabet_letter: 'Ç' }).success).toBe(false);
    expect(termSchema.safeParse({ ...term, alphabet_letter: '#' }).success).toBe(true);
  });
  it('limita termos relacionados a 12', () => {
    const ids = Array.from({ length: 13 }, (_, i) => `00000000-0000-0000-0000-${String(i).padStart(12, '0')}`);
    expect(termSchema.safeParse({ ...term, related_term_ids: ids }).success).toBe(false);
  });
});

describe('publishProblems', () => {
  it('exige conteúdo e resumo para publicar artigo', () => {
    expect(publishProblems('article', { content_text: '', excerpt: '' })).toHaveLength(2);
    expect(publishProblems('article', { content_text: 'x'.repeat(50), excerpt: 'Resumo' })).toEqual([]);
  });
  it('exige definição curta para publicar termo', () => {
    expect(publishProblems('glossary_term', { content_text: 'x'.repeat(50), short_definition: '' })).toHaveLength(1);
  });
});
