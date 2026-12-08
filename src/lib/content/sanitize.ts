import { CALLOUT_VARIANTS, type Doc, type DocNode, type Mark } from './types';

/**
 * Normaliza e sanitiza um documento rico antes de gravá-lo.
 *
 * - Aceita somente nós e marcas conhecidos (lista de permissão).
 * - Remove URLs perigosas (javascript:, data:, vbscript: …) de links e imagens.
 * - Converte H1 em H2: o único H1 da página pública é o título do conteúdo.
 * - Remove parágrafos vazios repetidos e limita o tamanho do documento.
 *
 * O resultado é renderizado no site sem `dangerouslySetInnerHTML`, portanto
 * nenhum HTML arbitrário chega ao navegador do visitante.
 */

const MAX_NODES = 60_000;
const MAX_TEXT = 20_000;

const BLOCK_TYPES = new Set([
  'paragraph',
  'heading',
  'bulletList',
  'orderedList',
  'listItem',
  'blockquote',
  'horizontalRule',
  'image',
  'table',
  'tableRow',
  'tableHeader',
  'tableCell',
  'callout',
]);
const INLINE_TYPES = new Set(['text', 'hardBreak']);
const ALIGNS = new Set(['left', 'center', 'right', 'justify']);

const LOCAL_BASE = 'https://local.invalid';

/**
 * Caminho do próprio site (`/blog/x`, `/glossario?letra=a`). Não basta olhar o primeiro
 * caractere: o navegador lê `/\outro.com` e `/<tab>/outro.com` como `//outro.com`, ou seja,
 * outro domínio. Por isso o caminho é resolvido como o navegador faria e a origem é conferida.
 */
export function isSameOriginPath(path: unknown): path is string {
  if (typeof path !== 'string' || !path.startsWith('/') || path.length > 2048) return false;
  try {
    return new URL(path, LOCAL_BASE).origin === LOCAL_BASE;
  } catch {
    return false;
  }
}

export function isSafeHref(href: unknown): href is string {
  if (typeof href !== 'string') return false;
  const value = href.trim();
  if (!value || value.length > 2048) return false;
  if (value.startsWith('/')) return isSameOriginPath(value);
  if (value.startsWith('#')) return true;
  try {
    const url = new URL(value);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function isSafeImageSrc(src: unknown): src is string {
  if (typeof src !== 'string') return false;
  const value = src.trim();
  if (value.startsWith('/')) return isSameOriginPath(value);
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function cleanMarks(marks: unknown): Mark[] | undefined {
  if (!Array.isArray(marks)) return undefined;
  const out: Mark[] = [];
  const seen = new Set<string>();
  for (const m of marks) {
    if (!m || typeof m !== 'object') continue;
    const type = (m as { type?: unknown }).type;
    if (typeof type !== 'string' || seen.has(type)) continue;
    if (type === 'link') {
      const href = (m as { attrs?: { href?: unknown } }).attrs?.href;
      if (!isSafeHref(href)) continue;
      const external = /^https?:\/\//i.test(href);
      out.push({
        type: 'link',
        attrs: {
          href: href.trim(),
          target: external ? '_blank' : null,
          rel: external ? 'noopener noreferrer' : null,
        },
      });
      seen.add(type);
    } else if (['bold', 'italic', 'underline', 'strike', 'code'].includes(type)) {
      out.push({ type } as Mark);
      seen.add(type);
    }
  }
  return out.length ? out : undefined;
}

function str(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const v = value.replace(/\s+/g, ' ').trim().slice(0, max);
  return v || null;
}

function num(value: unknown, min: number, max: number): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
}

type Ctx = { count: number };

function cleanInline(nodes: unknown, ctx: Ctx): DocNode[] {
  if (!Array.isArray(nodes)) return [];
  const out: DocNode[] = [];
  for (const raw of nodes) {
    if (!raw || typeof raw !== 'object' || ++ctx.count > MAX_NODES) continue;
    const node = raw as DocNode;
    if (node.type === 'text') {
      if (typeof node.text !== 'string' || node.text.length === 0) continue;
      const text = node.text.slice(0, MAX_TEXT);
      const marks = cleanMarks(node.marks);
      const prev = out[out.length - 1];
      // Junta textos adjacentes com as mesmas marcas.
      if (prev?.type === 'text' && JSON.stringify(prev.marks ?? null) === JSON.stringify(marks ?? null)) {
        prev.text = (prev.text ?? '') + text;
      } else {
        out.push(marks ? { type: 'text', text, marks } : { type: 'text', text });
      }
    } else if (node.type === 'hardBreak') {
      out.push({ type: 'hardBreak' });
    } else if (node.content) {
      // Nó de bloco dentro de contexto inline: aproveita somente o conteúdo.
      out.push(...cleanInline(node.content, ctx));
    }
  }
  // Remove quebras de linha e espaços nas extremidades.
  const isBlank = (n?: DocNode) => !!n && (n.type === 'hardBreak' || (n.type === 'text' && !n.text?.trim()));
  while (isBlank(out[0])) out.shift();
  while (isBlank(out[out.length - 1])) out.pop();
  if (out[0]?.type === 'text') out[0].text = out[0].text!.replace(/^\s+/, '');
  const last = out[out.length - 1];
  if (last?.type === 'text') last.text = last.text!.replace(/\s+$/, '');
  // Colapsa sequências de quebras de linha (máximo 2 seguidas).
  return out.filter((n, i) => {
    if (n.type === 'text' && !n.text?.trim() && out[i - 1]?.type === 'hardBreak' && out[i + 1]?.type === 'hardBreak') return false;
    return !(n.type === 'hardBreak' && out[i - 1]?.type === 'hardBreak' && out[i - 2]?.type === 'hardBreak');
  });
}

function hasText(nodes: DocNode[]): boolean {
  return nodes.some((n) => n.type === 'text' && !!n.text?.trim());
}

function paragraph(content: DocNode[], textAlign?: string | null): DocNode {
  const node: DocNode = { type: 'paragraph' };
  if (textAlign && ALIGNS.has(textAlign) && textAlign !== 'left') node.attrs = { textAlign };
  if (content.length) node.content = content;
  return node;
}

function cleanBlocks(nodes: unknown, ctx: Ctx, allowed?: Set<string>): DocNode[] {
  if (!Array.isArray(nodes)) return [];
  const out: DocNode[] = [];
  let pendingInline: DocNode[] = [];
  const flushInline = () => {
    const inline = cleanInline(pendingInline, ctx);
    if (hasText(inline)) out.push(paragraph(inline));
    pendingInline = [];
  };

  for (const raw of nodes) {
    if (!raw || typeof raw !== 'object' || ++ctx.count > MAX_NODES) continue;
    const node = raw as DocNode;
    if (INLINE_TYPES.has(node.type)) {
      pendingInline.push(node);
      continue;
    }
    flushInline();
    if (!BLOCK_TYPES.has(node.type) || (allowed && !allowed.has(node.type))) {
      // Nó desconhecido: preserva o conteúdo interno como blocos.
      if (node.content) out.push(...cleanBlocks(node.content, ctx, allowed));
      continue;
    }
    const cleaned = cleanBlock(node, ctx);
    if (cleaned) out.push(...(Array.isArray(cleaned) ? cleaned : [cleaned]));
  }
  flushInline();
  return out;
}

function cleanBlock(node: DocNode, ctx: Ctx): DocNode | DocNode[] | null {
  const attrs = node.attrs ?? {};
  switch (node.type) {
    case 'paragraph': {
      const content = cleanInline(node.content, ctx);
      if (!hasText(content)) return null;
      return paragraph(content, str(attrs.textAlign, 10));
    }
    case 'heading': {
      const content = cleanInline(node.content, ctx).map((n) =>
        // Títulos não precisam de negrito redundante.
        n.type === 'text' && n.marks ? { ...n, marks: n.marks.filter((m) => m.type !== 'bold') } : n,
      );
      content.forEach((n) => {
        if (n.marks && n.marks.length === 0) delete n.marks;
      });
      if (!hasText(content)) return null;
      const rawLevel = num(attrs.level, 1, 6) ?? 2;
      const level = rawLevel <= 2 ? 2 : rawLevel >= 4 ? 4 : 3;
      const out: DocNode = { type: 'heading', attrs: { level }, content };
      const align = str(attrs.textAlign, 10);
      if (align && ALIGNS.has(align) && align !== 'left') out.attrs!.textAlign = align;
      return out;
    }
    case 'bulletList':
    case 'orderedList': {
      const items = cleanBlocks(node.content, ctx).flatMap((child) =>
        child.type === 'listItem' ? [child] : [{ type: 'listItem', content: [child] }],
      );
      if (!items.length) return null;
      const out: DocNode = { type: node.type, content: items };
      if (node.type === 'orderedList') {
        const start = num(attrs.start, 1, 100000);
        if (start && start !== 1) out.attrs = { start };
      }
      return out;
    }
    case 'listItem': {
      const content = cleanBlocks(node.content, ctx);
      if (!content.length) return null;
      if (content[0].type !== 'paragraph') content.unshift({ type: 'paragraph' });
      return { type: 'listItem', content };
    }
    case 'blockquote': {
      const content = cleanBlocks(node.content, ctx, new Set(['paragraph', 'bulletList', 'orderedList', 'listItem']));
      return content.length ? { type: 'blockquote', content } : null;
    }
    case 'callout': {
      const variant = CALLOUT_VARIANTS.includes(attrs.variant as never) ? (attrs.variant as string) : 'info';
      const content = cleanBlocks(node.content, ctx, new Set(['paragraph', 'bulletList', 'orderedList', 'listItem']));
      return content.length ? { type: 'callout', attrs: { variant }, content } : null;
    }
    case 'horizontalRule':
      return { type: 'horizontalRule' };
    case 'image': {
      if (!isSafeImageSrc(attrs.src)) return null;
      return {
        type: 'image',
        attrs: {
          src: String(attrs.src).trim(),
          alt: str(attrs.alt, 300) ?? '',
          title: str(attrs.title, 300),
          caption: str(attrs.caption, 500),
          width: num(attrs.width, 40, 2400),
          height: num(attrs.height, 40, 2400),
          // Largura em % da coluna de texto; vazio = tamanho natural.
          size: num(attrs.size, 10, 100),
          // Posição na linha; vazio = centralizada.
          align: attrs.align === 'left' || attrs.align === 'right' ? attrs.align : null,
          mediaId: typeof attrs.mediaId === 'string' && /^[0-9a-f-]{36}$/i.test(attrs.mediaId) ? attrs.mediaId : null,
        },
      };
    }
    case 'table': {
      const rows = cleanBlocks(node.content, ctx, new Set(['tableRow'])).filter((r) => r.type === 'tableRow');
      return rows.length ? { type: 'table', content: rows } : null;
    }
    case 'tableRow': {
      const cells = (Array.isArray(node.content) ? node.content : [])
        .filter((c): c is DocNode => !!c && (c.type === 'tableCell' || c.type === 'tableHeader'))
        .map((cell) => {
          ctx.count++;
          const content = cleanBlocks(cell.content, ctx, new Set(['paragraph', 'bulletList', 'orderedList', 'listItem']));
          const cellAttrs: Record<string, unknown> = {};
          const colspan = num(cell.attrs?.colspan, 1, 20);
          const rowspan = num(cell.attrs?.rowspan, 1, 50);
          if (colspan && colspan > 1) cellAttrs.colspan = colspan;
          if (rowspan && rowspan > 1) cellAttrs.rowspan = rowspan;
          const out: DocNode = { type: cell.type, content: content.length ? content : [{ type: 'paragraph' }] };
          if (Object.keys(cellAttrs).length) out.attrs = cellAttrs;
          return out;
        });
      return cells.length ? { type: 'tableRow', content: cells } : null;
    }
    default:
      return null;
  }
}

export function sanitizeDoc(input: unknown): Doc {
  const ctx: Ctx = { count: 0 };
  const content =
    input && typeof input === 'object' && Array.isArray((input as Doc).content)
      ? cleanBlocks((input as Doc).content, ctx)
      : [];
  return { type: 'doc', content };
}
