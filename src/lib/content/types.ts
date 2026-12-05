/**
 * Estrutura do conteúdo rico (formato JSON do Tiptap/ProseMirror).
 * É o formato principal de armazenamento de artigos e termos do glossário.
 */
export type Mark =
  | { type: 'bold' }
  | { type: 'italic' }
  | { type: 'underline' }
  | { type: 'strike' }
  | { type: 'code' }
  | { type: 'link'; attrs: { href: string; target?: string | null; rel?: string | null } };

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export type DocNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: Mark[];
  text?: string;
};

export type Doc = { type: 'doc'; content: DocNode[] };

export const EMPTY_DOC: Doc = { type: 'doc', content: [] };

export const CALLOUT_VARIANTS = ['info', 'atencao', 'dica'] as const;
export type CalloutVariant = (typeof CALLOUT_VARIANTS)[number];

export function isDoc(value: unknown): value is Doc {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { type?: unknown }).type === 'doc' &&
    Array.isArray((value as { content?: unknown }).content)
  );
}
