import { z } from 'zod';
import { SLUG_PATTERN } from './text';

/**
 * Validação dos formulários do editor. Usada no navegador (mensagens imediatas)
 * e de novo no servidor, antes de gravar (a validação do cliente não é confiável).
 */
const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label}: use no máximo ${max} caracteres.`).optional().default('');

const optionalDate = z
  .string()
  .trim()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Data inválida.')
  .optional()
  .default('');

export const referenceSchema = z.object({
  title: z.string().trim().min(1, 'Informe o título da fonte.').max(300, 'Título da fonte muito longo.'),
  url: z
    .string()
    .trim()
    .max(2048)
    .refine((v) => v === '' || /^https?:\/\//i.test(v), 'O link da fonte deve começar com http:// ou https://.')
    .optional()
    .default(''),
  institution: optionalText(200, 'Instituição'),
  accessed_at: optionalDate,
  published_at: optionalDate,
});

const slugSchema = z
  .string()
  .trim()
  .min(1, 'Informe o endereço (slug).')
  .max(160, 'Endereço muito longo (máximo de 160 caracteres).')
  .regex(SLUG_PATTERN, 'Use só letras minúsculas sem acento, números e hífens. Ex.: imposto-de-renda-2026.');

const reviewFields = {
  last_reviewed_at: optionalDate,
  next_review_at: optionalDate,
  reviewed_by: optionalText(120, 'Revisado por'),
  review_notes: optionalText(2000, 'Notas de revisão'),
  review_pending: z.boolean().default(false),
  seo_title: optionalText(70, 'Título para o Google'),
  seo_description: optionalText(170, 'Descrição para o Google'),
  featured: z.boolean().default(false),
  references: z.array(referenceSchema).max(30, 'Use no máximo 30 fontes.').default([]),
};

const uuidOrEmpty = z
  .string()
  .trim()
  .refine((v) => v === '' || /^[0-9a-f-]{36}$/i.test(v), 'Identificador inválido.')
  .optional()
  .default('');

export const articleSchema = z.object({
  title: z.string().trim().min(3, 'O título precisa de pelo menos 3 caracteres.').max(200, 'Título muito longo (máximo de 200 caracteres).'),
  subtitle: optionalText(300, 'Subtítulo'),
  slug: slugSchema,
  excerpt: optionalText(600, 'Resumo'),
  content_json: z.unknown(),
  author_name: optionalText(120, 'Autor'),
  category_id: uuidOrEmpty,
  cover_image_id: uuidOrEmpty,
  cover_alt: optionalText(300, 'Texto alternativo da capa'),
  ...reviewFields,
});

export const termSchema = z.object({
  term: z.string().trim().min(1, 'Informe o termo.').max(160, 'Termo muito longo (máximo de 160 caracteres).'),
  title: z.string().trim().min(1, 'Informe o título da página.').max(200, 'Título muito longo (máximo de 200 caracteres).'),
  slug: slugSchema,
  alphabet_letter: z.string().regex(/^([A-Z]|#)$/, 'Letra inválida.'),
  short_definition: optionalText(600, 'Definição curta'),
  content_json: z.unknown(),
  synonyms: z.array(z.string().trim().min(1).max(160)).max(20, 'Use no máximo 20 sinônimos.').default([]),
  keywords: z.array(z.string().trim().min(1).max(80)).max(30, 'Use no máximo 30 palavras-chave.').default([]),
  related_term_ids: z.array(z.string().regex(/^[0-9a-f-]{36}$/i)).max(12, 'Escolha no máximo 12 termos relacionados.').default([]),
  ...reviewFields,
});

export type ArticleInput = z.input<typeof articleSchema>;
export type TermInput = z.input<typeof termSchema>;
export type ReferenceInput = z.input<typeof referenceSchema>;

/** Campos obrigatórios para publicar (rascunho pode ficar incompleto). */
export function publishProblems(kind: 'article' | 'glossary_term', data: { excerpt?: string; short_definition?: string; content_text: string }) {
  const problems: string[] = [];
  if (data.content_text.trim().length < 40) problems.push('Escreva o conteúdo antes de publicar.');
  if (kind === 'article' && !data.excerpt?.trim()) problems.push('Preencha o resumo: ele aparece na lista do blog e no Google.');
  if (kind === 'glossary_term' && !data.short_definition?.trim()) problems.push('Preencha a definição curta do termo.');
  return problems;
}
