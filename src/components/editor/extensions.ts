import { Node, mergeAttributes } from '@tiptap/core';
import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import StarterKit from '@tiptap/starter-kit';
import { CALLOUT_VARIANTS, type CalloutVariant } from '@/lib/content/types';
import { isSafeHref } from '@/lib/content/sanitize';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    callout: {
      setCallout: (variant: CalloutVariant) => ReturnType;
      unsetCallout: () => ReturnType;
    };
  }
}

/** Caixa de destaque (informação, atenção, dica). */
export const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: '(paragraph | bulletList | orderedList)+',
  defining: true,
  addAttributes() {
    return {
      variant: {
        default: 'info',
        parseHTML: (el) => {
          const v = el.getAttribute('data-variant');
          return CALLOUT_VARIANTS.includes(v as CalloutVariant) ? v : 'info';
        },
        renderHTML: (attrs) => ({ 'data-variant': attrs.variant }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'aside[data-callout]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['aside', mergeAttributes(HTMLAttributes, { 'data-callout': '', class: 'callout' }), ['div', 0]];
  },
  addCommands() {
    return {
      setCallout:
        (variant) =>
        ({ commands, editor }) => {
          if (editor.isActive('callout')) return commands.updateAttributes('callout', { variant });
          return commands.wrapIn(this.name, { variant });
        },
      unsetCallout:
        () =>
        ({ commands }) =>
          commands.lift(this.name),
    };
  },
});

/** Imagem com legenda, alinhamento e vínculo com a biblioteca de mídia. */
export const ContentImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      caption: { default: null, parseHTML: (el) => el.getAttribute('data-caption'), renderHTML: (a) => (a.caption ? { 'data-caption': a.caption } : {}) },
      align: { default: 'center', parseHTML: (el) => el.getAttribute('data-align') ?? 'center', renderHTML: (a) => ({ 'data-align': a.align }) },
      mediaId: { default: null, parseHTML: (el) => el.getAttribute('data-media-id'), renderHTML: (a) => (a.mediaId ? { 'data-media-id': a.mediaId } : {}) },
    };
  },
}).configure({ inline: false, allowBase64: false });

export function buildExtensions(placeholder: string) {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3, 4] },
      codeBlock: false,
      link: {
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https',
        isAllowedUri: (url) => isSafeHref(url),
        HTMLAttributes: { rel: 'noopener noreferrer', target: null },
      },
    }),
    TextAlign.configure({ types: ['heading', 'paragraph'], alignments: ['left', 'center', 'right', 'justify'] }),
    TableKit.configure({ table: { resizable: false, HTMLAttributes: { class: 'editor-table' } } }),
    ContentImage,
    Callout,
    Placeholder.configure({ placeholder }),
    CharacterCount,
  ];
}
