import Link from 'next/link';
import type { ReactNode } from 'react';
import { Info, Lightbulb, TriangleAlert } from 'lucide-react';
import { buildToc, docToPlainText } from '@/lib/content/analysis';
import { isSafeHref, isSafeImageSrc } from '@/lib/content/sanitize';
import type { Doc, DocNode, Mark } from '@/lib/content/types';

/**
 * Renderiza o JSON do editor como React, sem `dangerouslySetInnerHTML`.
 * Nós desconhecidos são ignorados; URLs são validadas de novo na renderização.
 */
/** `idPrefix` evita ids repetidos quando a mesma tela mostra vários textos. */
export function RichText({ doc, className, idPrefix }: { doc: Doc; className?: string; idPrefix?: string }) {
  const toc = buildToc(doc);
  let headingIndex = 0;
  const headingId = () => {
    const id = toc[headingIndex++]?.id;
    return id && idPrefix ? `${idPrefix}-${id}` : id;
  };

  return (
    <div className={['prose-content', className].filter(Boolean).join(' ')}>
      {doc.content.map((node, i) => (
        <Block key={i} node={node} headingId={headingId} />
      ))}
    </div>
  );
}

function alignClass(node: DocNode) {
  const align = node.attrs?.textAlign;
  return align === 'center' || align === 'right' || align === 'justify' ? `text-${align}` : undefined;
}

function Block({ node, headingId }: { node: DocNode; headingId: () => string | undefined }): ReactNode {
  const children = node.content ?? [];
  switch (node.type) {
    case 'paragraph':
      return children.length ? <p className={alignClass(node)}><Inline nodes={children} /></p> : null;
    case 'heading': {
      if (!docToPlainText(node).trim()) return null;
      const level = Number(node.attrs?.level ?? 2);
      const id = headingId();
      const content = <Inline nodes={children} />;
      if (level <= 2) return <h2 id={id} className={alignClass(node)}>{content}</h2>;
      if (level === 3) return <h3 id={id} className={alignClass(node)}>{content}</h3>;
      return <h4 className={alignClass(node)}>{content}</h4>;
    }
    case 'bulletList':
      return <ul>{children.map((c, i) => <Block key={i} node={c} headingId={headingId} />)}</ul>;
    case 'orderedList': {
      const start = Number(node.attrs?.start ?? 1);
      return (
        <ol start={start > 1 ? start : undefined}>
          {children.map((c, i) => <Block key={i} node={c} headingId={headingId} />)}
        </ol>
      );
    }
    case 'listItem':
      return <li>{children.map((c, i) => <Block key={i} node={c} headingId={headingId} />)}</li>;
    case 'blockquote':
      return <blockquote>{children.map((c, i) => <Block key={i} node={c} headingId={headingId} />)}</blockquote>;
    case 'horizontalRule':
      return <hr />;
    case 'callout': {
      const variant = String(node.attrs?.variant ?? 'info');
      const Icon = variant === 'atencao' ? TriangleAlert : variant === 'dica' ? Lightbulb : Info;
      const label = variant === 'atencao' ? 'Atenção' : variant === 'dica' ? 'Dica' : 'Informação';
      return (
        <aside className="callout" data-variant={variant} aria-label={label}>
          <Icon aria-hidden className="callout-icon" size={20} strokeWidth={1.75} />
          <div>{children.map((c, i) => <Block key={i} node={c} headingId={headingId} />)}</div>
        </aside>
      );
    }
    case 'image': {
      const src = node.attrs?.src;
      if (!isSafeImageSrc(src)) return null;
      const alt = typeof node.attrs?.alt === 'string' ? node.attrs.alt : '';
      const caption = typeof node.attrs?.caption === 'string' ? node.attrs.caption : null;
      const width = Number(node.attrs?.width) || undefined;
      const height = Number(node.attrs?.height) || undefined;
      const rawSize = Number(node.attrs?.size);
      const size = Number.isFinite(rawSize) && rawSize >= 10 && rawSize <= 100 ? Math.round(rawSize) : null;
      const align = node.attrs?.align === 'left' || node.attrs?.align === 'right' ? node.attrs.align : null;
      return (
        <figure className="figure" data-size={size ?? undefined} data-align={align ?? undefined} style={size ? { width: `${size}%` } : undefined}>
          {/* Imagens do conteúdo vêm do Storage já otimizadas em WebP no upload. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
          {caption ? <figcaption>{caption}</figcaption> : null}
        </figure>
      );
    }
    case 'table':
      return (
        <div className="table-wrap" role="region" aria-label="Tabela" tabIndex={0}>
          <table>
            <tbody>{children.map((row, i) => <Block key={i} node={row} headingId={headingId} />)}</tbody>
          </table>
        </div>
      );
    case 'tableRow':
      return <tr>{children.map((cell, i) => <Block key={i} node={cell} headingId={headingId} />)}</tr>;
    case 'tableHeader':
    case 'tableCell': {
      const Tag = node.type === 'tableHeader' ? 'th' : 'td';
      const colSpan = Number(node.attrs?.colspan) > 1 ? Number(node.attrs?.colspan) : undefined;
      const rowSpan = Number(node.attrs?.rowspan) > 1 ? Number(node.attrs?.rowspan) : undefined;
      return (
        <Tag colSpan={colSpan} rowSpan={rowSpan} scope={Tag === 'th' ? 'col' : undefined}>
          {children.map((c, i) => <Block key={i} node={c} headingId={headingId} />)}
        </Tag>
      );
    }
    default:
      return null;
  }
}

function Inline({ nodes }: { nodes: DocNode[] }) {
  return (
    <>
      {nodes.map((node, i) => {
        if (node.type === 'hardBreak') return <br key={i} />;
        if (node.type !== 'text' || !node.text) return null;
        return <Marked key={i} text={node.text} marks={node.marks ?? []} />;
      })}
    </>
  );
}

function Marked({ text, marks }: { text: string; marks: Mark[] }) {
  let out: ReactNode = text;
  // Link por fora, ênfases por dentro.
  const ordered = [...marks].sort((a, b) => (a.type === 'link' ? 1 : 0) - (b.type === 'link' ? 1 : 0));
  for (const mark of ordered) {
    switch (mark.type) {
      case 'bold':
        out = <strong>{out}</strong>;
        break;
      case 'italic':
        out = <em>{out}</em>;
        break;
      case 'underline':
        out = <u>{out}</u>;
        break;
      case 'strike':
        out = <s>{out}</s>;
        break;
      case 'code':
        out = <code>{out}</code>;
        break;
      case 'link': {
        const href = mark.attrs?.href;
        if (!isSafeHref(href)) break;
        if (href.startsWith('/') || href.startsWith('#')) {
          out = <Link href={href}>{out}</Link>;
        } else {
          out = (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {out}
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          );
        }
        break;
      }
    }
  }
  return <>{out}</>;
}
