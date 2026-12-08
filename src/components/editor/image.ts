import type { Editor } from '@tiptap/core';
import Image from '@tiptap/extension-image';
import { NodeSelection, Plugin, PluginKey, type EditorState } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { toast } from 'sonner';
import { uploadImage } from '@/lib/media/upload-client';

/** Menor tamanho aceito ao redimensionar (porcentagem da largura do texto). */
export const MIN_IMAGE_SIZE = 15;

/** Posição da imagem na linha. `null` = centralizada (padrão). */
export type ImageAlign = 'left' | 'right' | null;
export const parseImageAlign = (value: unknown): ImageAlign => (value === 'left' || value === 'right' ? value : null);

const isImageFile = (file: File) => file.type.startsWith('image/');

// Marcadores "Enviando imagem…" que acompanham a edição enquanto o envio não termina --------------

type PlaceholderMeta = { add?: { id: object; pos: number; order: number }[]; remove?: { id: object } };
const uploadKey = new PluginKey<DecorationSet>('imageUpload');

function placeholderWidget() {
  const el = document.createElement('div');
  el.className = 'editor-upload-placeholder';
  el.textContent = 'Enviando imagem…';
  el.setAttribute('role', 'status');
  return el;
}

const uploadPlaceholders = new Plugin<DecorationSet>({
  key: uploadKey,
  state: {
    init: () => DecorationSet.empty,
    apply(tr, set) {
      let next = set.map(tr.mapping, tr.doc);
      const meta = tr.getMeta(uploadKey) as PlaceholderMeta | undefined;
      if (meta?.add?.length) {
        // `side` mantém os marcadores na ordem em que os arquivos foram escolhidos.
        next = next.add(tr.doc, meta.add.map((a) => Decoration.widget(a.pos, placeholderWidget, { id: a.id, side: a.order + 1 })));
      }
      if (meta?.remove) {
        const id = meta.remove.id;
        next = next.remove(next.find(undefined, undefined, (spec) => spec.id === id));
      }
      return next;
    },
  },
  props: {
    decorations: (state) => uploadKey.getState(state),
  },
});

function findPlaceholder(state: EditorState, id: object): number | null {
  const found = uploadKey.getState(state)?.find(undefined, undefined, (spec) => spec.id === id);
  return found?.length ? found[0].from : null;
}

/**
 * Envia imagens do computador (botão, Ctrl+V ou arrastar) e coloca cada uma no texto quando o
 * envio termina. Enquanto isso, um aviso "Enviando imagem…" ocupa o lugar e acompanha a edição.
 */
export async function insertImageFiles(editor: Editor, files: File[], at?: number) {
  const images = files.filter(isImageFile);
  if (!images.length || editor.isDestroyed) return;

  const ids = images.map(() => ({}));
  const tr = editor.state.tr;
  if (at === undefined && !tr.selection.empty) tr.deleteSelection();
  const pos = Math.min(at ?? tr.selection.from, tr.doc.content.size);
  editor.view.dispatch(tr.setMeta(uploadKey, { add: ids.map((id, order) => ({ id, pos, order })) } satisfies PlaceholderMeta));

  for (const [i, file] of images.entries()) {
    const id = ids[i];
    try {
      const asset = await uploadImage({ file });
      if (editor.isDestroyed) return;
      const where = findPlaceholder(editor.state, id);
      if (where === null) continue; // o trecho foi apagado durante o envio
      editor
        .chain()
        .command(({ tr: t }) => {
          t.setMeta(uploadKey, { remove: { id } } satisfies PlaceholderMeta);
          return true;
        })
        .insertContentAt(
          where,
          { type: 'image', attrs: { src: asset.public_url, alt: '', mediaId: asset.id, width: asset.width, height: asset.height } },
          { updateSelection: false },
        )
        .run();
    } catch (err) {
      if (editor.isDestroyed) return;
      editor.view.dispatch(editor.state.tr.setMeta(uploadKey, { remove: { id } } satisfies PlaceholderMeta));
      toast.error(err instanceof Error ? err.message : 'Não foi possível enviar a imagem. Tente de novo.');
    }
  }
}

// Colar e arrastar ---------------------------------------------------------------------------

const STORAGE_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''}/storage/v1/object/public/`;

/** Imagens que já estão no armazenamento do site (por exemplo, copiadas de outro artigo). */
function isOwnImage(src: string | null) {
  return !!src && (src.startsWith(STORAGE_PREFIX) || (src.startsWith('/') && !src.startsWith('//')));
}

function htmlHasText(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+/g, '').length > 0;
}

function pastePlugin(editor: Editor) {
  return new Plugin({
    key: new PluginKey('imagePaste'),
    props: {
      handlePaste(_view, event) {
        const data = event.clipboardData;
        const files = Array.from(data?.files ?? []).filter(isImageFile);
        if (!data || !files.length) return false;
        // Ao copiar texto do Word ou do Excel vem junto uma "foto" do trecho: nesse caso cola o texto.
        const html = data.getData('text/html');
        if (html && htmlHasText(html)) return false;
        event.preventDefault();
        void insertImageFiles(editor, files);
        return true;
      },
      handleDrop(view, event, _slice, moved) {
        if (moved) return false;
        const files = Array.from(event.dataTransfer?.files ?? []).filter(isImageFile);
        if (!files.length) return false;
        event.preventDefault();
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        void insertImageFiles(editor, files, pos);
        return true;
      },
      // Imagens de outros sites não aparecem no site publicado (só as enviadas para cá).
      transformPastedHTML(html) {
        if (!/<img[\s>]/i.test(html)) return html;
        const doc = new DOMParser().parseFromString(html, 'text/html');
        let removed = 0;
        doc.querySelectorAll('img').forEach((img) => {
          if (isOwnImage(img.getAttribute('src'))) return;
          img.remove();
          removed++;
        });
        if (removed) {
          toast.info('As imagens que vieram junto com o texto não foram coladas. Copie só a imagem e cole de novo, ou use o botão de imagem.');
        }
        return doc.body.innerHTML;
      },
    },
  });
}

// Imagem no texto: tamanho ajustável pelo canto e posição pelos botões de alinhamento -------

/**
 * Imagem do conteúdo. `size` é a largura em porcentagem da coluna de texto (vazio = tamanho
 * natural, limitado à largura do texto) e `align` a posição na linha (esquerda, centro ou
 * direita; vazio = centro). Arrastar o quadradinho do canto muda o tamanho; a barra da imagem
 * tem atalhos de tamanho e os botões de alinhamento da barra principal mudam a posição.
 */
export const ContentImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      caption: { default: null, parseHTML: (el) => el.getAttribute('data-caption'), renderHTML: (a) => (a.caption ? { 'data-caption': a.caption } : {}) },
      size: {
        default: null,
        parseHTML: (el) => {
          const n = Number(el.getAttribute('data-size'));
          return Number.isFinite(n) && n >= MIN_IMAGE_SIZE && n <= 100 ? Math.round(n) : null;
        },
        renderHTML: (a) => (a.size ? { 'data-size': a.size } : {}),
      },
      align: {
        default: null,
        parseHTML: (el) => parseImageAlign(el.getAttribute('data-align')),
        renderHTML: (a) => (a.align ? { 'data-align': a.align } : {}),
      },
      mediaId: { default: null, parseHTML: (el) => el.getAttribute('data-media-id'), renderHTML: (a) => (a.mediaId ? { 'data-media-id': a.mediaId } : {}) },
    };
  },

  addProseMirrorPlugins() {
    return [uploadPlaceholders, pastePlugin(this.editor)];
  },

  addNodeView() {
    return ({ node: initialNode, editor, getPos }) => {
      let node = initialNode;
      const dom = document.createElement('figure');
      dom.className = 'editor-figure';
      const frame = dom.appendChild(document.createElement('div'));
      frame.className = 'editor-figure-frame';
      const img = frame.appendChild(document.createElement('img'));
      img.draggable = false;
      const handle = frame.appendChild(document.createElement('span'));
      handle.className = 'editor-resize-handle';
      handle.title = 'Arraste para aumentar ou diminuir a imagem';
      handle.setAttribute('aria-hidden', 'true');
      const badge = frame.appendChild(document.createElement('span'));
      badge.className = 'editor-size-badge';
      badge.hidden = true;
      const caption = dom.appendChild(document.createElement('figcaption'));

      const render = () => {
        const { src, alt, width, height, size, align, caption: text } = node.attrs as {
          src: string;
          alt: string | null;
          width: number | null;
          height: number | null;
          size: number | null;
          align: string | null;
          caption: string | null;
        };
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        img.alt = alt ?? '';
        if (width && height) {
          img.width = width;
          img.height = height;
        } else {
          img.removeAttribute('width');
          img.removeAttribute('height');
        }
        frame.style.width = size ? `${size}%` : '';
        dom.dataset.sized = size ? 'true' : 'false';
        dom.dataset.align = parseImageAlign(align) ?? 'center';
        caption.textContent = text ?? '';
        caption.hidden = !text;
      };
      render();

      let resizing = false;
      // Evita que o navegador comece a arrastar a imagem ou selecionar texto.
      handle.addEventListener('mousedown', (e) => e.preventDefault());
      handle.addEventListener('pointerdown', (e) => {
        if (!editor.isEditable || e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const full = dom.clientWidth;
        if (!full) return;
        const startX = e.clientX;
        const startWidth = frame.getBoundingClientRect().width;
        // Centralizada, a largura muda o dobro do que o canto anda; à esquerda, o mesmo tanto;
        // à direita o puxador fica no canto esquerdo, então arrastar para a esquerda aumenta.
        const align = parseImageAlign(node.attrs.align);
        const factor = align === 'left' ? 1 : align === 'right' ? -1 : 2;
        let size = Math.round((startWidth / full) * 100);
        resizing = true;
        dom.classList.add('is-resizing');
        dom.dataset.sized = 'true';
        badge.hidden = false;
        badge.textContent = `${size}%`;
        handle.setPointerCapture(e.pointerId);

        const move = (ev: PointerEvent) => {
          const raw = ((startWidth + (ev.clientX - startX) * factor) / full) * 100;
          size = raw >= 97 ? 100 : Math.min(100, Math.max(MIN_IMAGE_SIZE, Math.round(raw)));
          frame.style.width = `${size}%`;
          badge.textContent = `${size}%`;
        };
        const end = () => {
          handle.removeEventListener('pointermove', move);
          handle.removeEventListener('pointerup', end);
          handle.removeEventListener('pointercancel', end);
          resizing = false;
          dom.classList.remove('is-resizing');
          badge.hidden = true;
          const pos = getPos();
          if (typeof pos !== 'number') return render();
          const tr = editor.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, size });
          tr.setSelection(NodeSelection.create(tr.doc, pos));
          editor.view.dispatch(tr);
        };
        handle.addEventListener('pointermove', move);
        handle.addEventListener('pointerup', end);
        handle.addEventListener('pointercancel', end);
      });

      return {
        dom,
        update: (next) => {
          if (next.type !== node.type) return false;
          node = next;
          if (!resizing) render();
          return true;
        },
        stopEvent: (event) => event.target instanceof Element && handle.contains(event.target),
        ignoreMutation: () => true,
      };
    };
  },
}).configure({ inline: false, allowBase64: false });
