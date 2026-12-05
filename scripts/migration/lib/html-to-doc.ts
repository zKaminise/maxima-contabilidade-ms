/**
 * Conversão de HTML legado (WordPress/Elementor) para o formato JSON do editor.
 *
 * Preserva a informação: títulos, parágrafos, listas, tabelas, citações, links,
 * imagens e ênfases. Remove apenas elementos de layout (scripts, estilos,
 * anúncios, metadados colados no corpo do artigo). O resultado passa por
 * `sanitizeDoc`, a mesma sanitização aplicada ao conteúdo salvo pelo painel.
 */
import * as cheerio from 'cheerio';
import type { AnyNode, Element } from 'domhandler';
import { sanitizeDoc } from '../../../src/lib/content/sanitize';
import type { Doc, DocNode, Mark } from '../../../src/lib/content/types';

export type ConvertOptions = {
  /** Reescreve URLs de links (ex.: URLs legadas → novas rotas). */
  rewriteHref?: (href: string) => string;
  /** Reescreve URLs de imagens (ex.: wp-content → mídia migrada). */
  rewriteImageSrc?: (src: string) => string | null;
  /** Remove o primeiro H1 se ele repetir o título do conteúdo. */
  dropTitleHeading?: string;
};

const STRIP_SELECTORS = [
  'script',
  'style',
  'noscript',
  'iframe',
  'form',
  'input',
  'button',
  'svg',
  'meta',
  'link',
  'title',
  'head',
  '.anuncio-adsninja',
  '.sharedaddy',
  '.elementor-share-buttons',
].join(',');

const BLOCK_TAGS = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'hr', 'table', 'thead', 'tbody',
  'tfoot', 'tr', 'td', 'th', 'figure', 'img', 'div', 'section', 'article', 'header', 'footer', 'main',
  'aside', 'nav', 'figcaption', 'pre', 'dl', 'dt', 'dd', 'body', 'html', 'caption',
]);

const MARK_TAGS: Record<string, Mark['type']> = {
  strong: 'bold',
  b: 'bold',
  em: 'italic',
  i: 'italic',
  u: 'underline',
  s: 'strike',
  del: 'strike',
  strike: 'strike',
  code: 'code',
};

function normalizeSpace(text: string): string {
  return text.replace(/[ \s]+/g, ' ');
}

function isElement(node: AnyNode): node is Element {
  return node.type === 'tag' || node.type === 'script' || node.type === 'style';
}

function hasBlockChild(el: Element): boolean {
  return el.children.some((c) => isElement(c) && BLOCK_TAGS.has(c.name));
}

export function htmlToDoc(html: string, options: ConvertOptions = {}): Doc {
  const $ = cheerio.load(html, { xml: false });
  $(STRIP_SELECTORS).remove();
  // Comentários HTML
  $('*')
    .contents()
    .filter((_, n) => n.type === 'comment')
    .remove();

  const rewriteHref = options.rewriteHref ?? ((h: string) => h);
  const rewriteImg = options.rewriteImageSrc ?? ((s: string) => s);

  const inline = (nodes: AnyNode[], marks: Mark[]): DocNode[] => {
    const out: DocNode[] = [];
    for (const node of nodes) {
      if (node.type === 'text') {
        const text = normalizeSpace((node as unknown as { data: string }).data);
        if (text) out.push(marks.length ? { type: 'text', text, marks: [...marks] } : { type: 'text', text });
        continue;
      }
      if (!isElement(node)) continue;
      const tag = node.name;
      if (tag === 'br') {
        out.push({ type: 'hardBreak' });
      } else if (MARK_TAGS[tag]) {
        out.push(...inline(node.children, [...marks, { type: MARK_TAGS[tag] } as Mark]));
      } else if (tag === 'a') {
        const href = $(node).attr('href');
        const next = href ? [...marks.filter((m) => m.type !== 'link'), { type: 'link', attrs: { href: rewriteHref(href) } } as Mark] : marks;
        out.push(...inline(node.children, next));
      } else if (tag === 'img') {
        // Imagens no meio do texto são tratadas como blocos pelo chamador.
        continue;
      } else {
        out.push(...inline(node.children, marks));
      }
    }
    return out;
  };

  const image = (el: Element, caption?: string | null): DocNode | null => {
    const src = $(el).attr('data-src') || $(el).attr('src');
    if (!src) return null;
    const rewritten = rewriteImg(src);
    if (!rewritten) return null;
    return {
      type: 'image',
      attrs: {
        src: rewritten,
        alt: normalizeSpace($(el).attr('alt') ?? '').trim(),
        caption: caption ?? null,
        width: Number($(el).attr('width')) || null,
        height: Number($(el).attr('height')) || null,
        align: 'center',
      },
    };
  };

  const blocks = (nodes: AnyNode[]): DocNode[] => {
    const out: DocNode[] = [];
    let buffer: AnyNode[] = [];
    const flush = () => {
      if (!buffer.length) return;
      const content = inline(buffer, []);
      if (content.some((n) => n.type === 'text' && n.text?.trim())) out.push({ type: 'paragraph', content });
      // Imagens soltas dentro do buffer
      for (const n of buffer) {
        if (isElement(n)) $(n).find('img').addBack('img').each((_, img) => {
          const node = image(img as Element);
          if (node) out.push(node);
        });
      }
      buffer = [];
    };

    for (const node of nodes) {
      if (!isElement(node) || !BLOCK_TAGS.has(node.name)) {
        buffer.push(node);
        continue;
      }
      flush();
      const el = node;
      const tag = el.name;
      if (/^h[1-6]$/.test(tag)) {
        out.push({ type: 'heading', attrs: { level: Number(tag[1]) }, content: inline(el.children, []) });
      } else if (tag === 'p' || tag === 'dt' || tag === 'dd' || tag === 'figcaption' || tag === 'caption') {
        if (hasBlockChild(el)) out.push(...blocks(el.children));
        else {
          const align = ($(el).attr('style') ?? '').match(/text-align:\s*(center|right|justify)/)?.[1];
          out.push({ type: 'paragraph', attrs: align ? { textAlign: align } : undefined, content: inline(el.children, []) });
          $(el).find('img').each((_, img) => {
            const n = image(img as Element);
            if (n) out.push(n);
          });
        }
      } else if (tag === 'pre') {
        out.push({ type: 'paragraph', content: [{ type: 'text', text: $(el).text(), marks: [{ type: 'code' }] }] });
      } else if (tag === 'ul' || tag === 'ol') {
        const items = el.children
          .filter((c): c is Element => isElement(c) && c.name === 'li')
          .map((li) => ({ type: 'listItem', content: hasBlockChild(li) ? blocks(li.children) : [{ type: 'paragraph', content: inline(li.children, []) }] }));
        const start = Number($(el).attr('start'));
        out.push({ type: tag === 'ul' ? 'bulletList' : 'orderedList', attrs: tag === 'ol' && start > 1 ? { start } : undefined, content: items });
      } else if (tag === 'li') {
        out.push({ type: 'paragraph', content: inline(el.children, []) });
      } else if (tag === 'blockquote') {
        out.push({ type: 'blockquote', content: hasBlockChild(el) ? blocks(el.children) : [{ type: 'paragraph', content: inline(el.children, []) }] });
      } else if (tag === 'hr') {
        out.push({ type: 'horizontalRule' });
      } else if (tag === 'img') {
        const n = image(el);
        if (n) out.push(n);
      } else if (tag === 'figure') {
        const caption = normalizeSpace($(el).find('figcaption').text()).trim() || null;
        const img = $(el).find('img').get(0);
        if (img) {
          const n = image(img, caption);
          if (n) out.push(n);
        } else if ($(el).find('table').length) {
          out.push(...blocks($(el).find('table').toArray()));
        }
      } else if (tag === 'table') {
        const rows = $(el)
          .find('tr')
          .toArray()
          .map((tr) => ({
            type: 'tableRow',
            content: (tr as Element).children
              .filter((c): c is Element => isElement(c) && (c.name === 'td' || c.name === 'th'))
              .map((cell) => ({
                type: cell.name === 'th' ? 'tableHeader' : 'tableCell',
                attrs: { colspan: Number($(cell).attr('colspan')) || 1, rowspan: Number($(cell).attr('rowspan')) || 1 },
                content: hasBlockChild(cell) ? blocks(cell.children) : [{ type: 'paragraph', content: inline(cell.children, []) }],
              })),
          }));
        out.push({ type: 'table', content: rows });
      } else {
        // Contêineres (div, section, article…): desce na árvore.
        out.push(...blocks(el.children));
      }
    }
    flush();
    return out;
  };

  const root = $('body').length ? $('body').get(0)! : $.root().get(0)!;
  let content = blocks((root as Element).children ?? []);

  if (options.dropTitleHeading) {
    const norm = (s: string) => normalizeSpace(s).trim().toLowerCase();
    const target = norm(options.dropTitleHeading);
    const idx = content.findIndex((n) => n.type === 'heading');
    if (idx >= 0 && idx < 3) {
      const text = (content[idx].content ?? []).map((n) => n.text ?? '').join('');
      if (norm(text) === target) content = content.filter((_, i) => i !== idx);
    }
  }

  return sanitizeDoc({ type: 'doc', content });
}
