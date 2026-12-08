'use client';

import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import { useRef, useState, type ReactNode } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Columns3,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Info,
  Italic,
  Lightbulb,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Rows3,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  TriangleAlert,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import { buildExtensions } from '@/components/editor/extensions';
import { insertImageFiles, parseImageAlign } from '@/components/editor/image';
import { isSafeHref } from '@/lib/content/sanitize';
import { toPlainJson, type Doc } from '@/lib/content/types';

type Props = {
  value: Doc;
  onChange: (doc: Doc) => void;
  placeholder?: string;
  label: string;
};

/** Editor de texto rico (Tiptap) com barra de ferramentas no estilo de um processador de texto. */
export function RichTextEditor({ value, onChange, placeholder = 'Comece a escrever…', label }: Props) {
  const editor = useEditor({
    extensions: buildExtensions(placeholder),
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose-content editor-content min-h-[28rem] max-w-none px-5 py-6 focus:outline-none sm:px-10',
        'aria-label': label,
        'aria-multiline': 'true',
        role: 'textbox',
        spellcheck: 'true',
        lang: 'pt-BR',
      },
    },
    onUpdate: ({ editor }) => onChange(toPlainJson(editor.getJSON()) as Doc),
  });

  if (!editor) {
    return <div className="min-h-[32rem] rounded-md border border-line-strong bg-white" aria-busy="true" />;
  }
  return (
    <div className="rounded-md border border-line-strong bg-white focus-within:border-ink">
      <Toolbar editor={editor} />
      <ContextBar editor={editor} />
      <EditorContent editor={editor} />
      <Counter editor={editor} />
    </div>
  );
}

function Counter({ editor }: { editor: Editor }) {
  const { words, chars } = useEditorState({
    editor,
    selector: ({ editor }) => ({ words: editor.storage.characterCount.words() as number, chars: editor.storage.characterCount.characters() as number }),
  });
  return (
    <div className="flex justify-end gap-4 border-t border-line px-4 py-2 text-xs text-muted" aria-live="off">
      <span>{words} palavras</span>
      <span>{chars} caracteres</span>
      <span>~{Math.max(1, Math.round(words / 200))} min de leitura</span>
    </div>
  );
}

function ToolButton({ label, onClick, active, disabled, children }: { label: string; onClick: () => void; active?: boolean; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active ?? undefined}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="inline-flex size-9 items-center justify-center rounded text-ink hover:bg-lilac disabled:opacity-35 aria-pressed:bg-ink aria-pressed:text-white"
    >
      {children}
    </button>
  );
}

const Sep = () => <span aria-hidden className="mx-1 h-6 w-px bg-line" />;

function Toolbar({ editor }: { editor: Editor }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      strike: e.isActive('strike'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      h4: e.isActive('heading', { level: 4 }),
      paragraph: e.isActive('paragraph') && !e.isActive('heading'),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      link: e.isActive('link'),
      left: e.isActive({ textAlign: 'left' }),
      center: e.isActive({ textAlign: 'center' }),
      right: e.isActive({ textAlign: 'right' }),
      justify: e.isActive({ textAlign: 'justify' }),
      table: e.isActive('table'),
      callout: e.isActive('callout'),
      image: e.isActive('image'),
      imageAlign: e.isActive('image') ? (parseImageAlign(e.getAttributes('image').align) ?? 'center') : null,
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  const s16 = 17;

  return (
    <>
      <div role="toolbar" aria-label="Formatação do texto" className="sticky top-14 z-10 flex flex-wrap items-center gap-0.5 rounded-t-md border-b border-line bg-white/95 px-2 py-1.5 backdrop-blur lg:top-0">
        <ToolButton label="Desfazer (Ctrl+Z)" onClick={() => c().undo().run()} disabled={!s.canUndo}><Undo2 size={s16} /></ToolButton>
        <ToolButton label="Refazer (Ctrl+Shift+Z)" onClick={() => c().redo().run()} disabled={!s.canRedo}><Redo2 size={s16} /></ToolButton>
        <Sep />
        <ToolButton label="Parágrafo" onClick={() => c().setParagraph().run()} active={s.paragraph}><Pilcrow size={s16} /></ToolButton>
        <ToolButton label="Título de seção" onClick={() => c().toggleHeading({ level: 2 }).run()} active={s.h2}><Heading2 size={s16} /></ToolButton>
        <ToolButton label="Subtítulo" onClick={() => c().toggleHeading({ level: 3 }).run()} active={s.h3}><Heading3 size={s16} /></ToolButton>
        <ToolButton label="Título menor" onClick={() => c().toggleHeading({ level: 4 }).run()} active={s.h4}><Heading4 size={s16} /></ToolButton>
        <Sep />
        <ToolButton label="Negrito (Ctrl+B)" onClick={() => c().toggleBold().run()} active={s.bold}><Bold size={s16} /></ToolButton>
        <ToolButton label="Itálico (Ctrl+I)" onClick={() => c().toggleItalic().run()} active={s.italic}><Italic size={s16} /></ToolButton>
        <ToolButton label="Sublinhado (Ctrl+U)" onClick={() => c().toggleUnderline().run()} active={s.underline}><UnderlineIcon size={s16} /></ToolButton>
        <ToolButton label="Tachado" onClick={() => c().toggleStrike().run()} active={s.strike}><Strikethrough size={s16} /></ToolButton>
        <ToolButton label={s.link ? 'Editar link' : 'Inserir link (Ctrl+K)'} onClick={() => setLinkOpen(true)} active={s.link}><LinkIcon size={s16} /></ToolButton>
        {s.link ? <ToolButton label="Remover link" onClick={() => c().extendMarkRange('link').unsetLink().run()}><Unlink size={s16} /></ToolButton> : null}
        <ToolButton label="Limpar formatação" onClick={() => c().unsetAllMarks().clearNodes().run()}><RemoveFormatting size={s16} /></ToolButton>
        <Sep />
        {/* Com uma imagem selecionada, os mesmos botões mudam a posição da imagem na linha. */}
        <ToolButton
          label={s.image ? 'Imagem à esquerda' : 'Alinhar à esquerda'}
          onClick={() => (s.image ? c().updateAttributes('image', { align: 'left' }).run() : c().setTextAlign('left').run())}
          active={s.image ? s.imageAlign === 'left' : s.left}
        >
          <AlignLeft size={s16} />
        </ToolButton>
        <ToolButton
          label={s.image ? 'Imagem no centro' : 'Centralizar'}
          onClick={() => (s.image ? c().updateAttributes('image', { align: null }).run() : c().setTextAlign('center').run())}
          active={s.image ? s.imageAlign === 'center' : s.center}
        >
          <AlignCenter size={s16} />
        </ToolButton>
        <ToolButton
          label={s.image ? 'Imagem à direita' : 'Alinhar à direita'}
          onClick={() => (s.image ? c().updateAttributes('image', { align: 'right' }).run() : c().setTextAlign('right').run())}
          active={s.image ? s.imageAlign === 'right' : s.right}
        >
          <AlignRight size={s16} />
        </ToolButton>
        <ToolButton label="Justificar" onClick={() => c().setTextAlign('justify').run()} active={!s.image && s.justify} disabled={s.image}>
          <AlignJustify size={s16} />
        </ToolButton>
        <Sep />
        <ToolButton label="Lista com marcadores" onClick={() => c().toggleBulletList().run()} active={s.bullet}><List size={s16} /></ToolButton>
        <ToolButton label="Lista numerada" onClick={() => c().toggleOrderedList().run()} active={s.ordered}><ListOrdered size={s16} /></ToolButton>
        <ToolButton label="Citação" onClick={() => c().toggleBlockquote().run()} active={s.quote}><Quote size={s16} /></ToolButton>
        <ToolButton label="Linha divisória" onClick={() => c().setHorizontalRule().run()}><Minus size={s16} /></ToolButton>
        <Sep />
        <ToolButton label="Caixa de informação" onClick={() => c().setCallout('info').run()}><Info size={s16} /></ToolButton>
        <ToolButton label="Caixa de atenção" onClick={() => c().setCallout('atencao').run()}><TriangleAlert size={s16} /></ToolButton>
        <ToolButton label="Caixa de dica" onClick={() => c().setCallout('dica').run()}><Lightbulb size={s16} /></ToolButton>
        <Sep />
        <ToolButton label="Inserir imagem do computador (ou cole com Ctrl+V)" onClick={() => fileRef.current?.click()}><ImagePlus size={s16} /></ToolButton>
        <ToolButton label="Inserir tabela" onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} disabled={s.table}><TableIcon size={s16} /></ToolButton>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        multiple
        hidden
        aria-hidden
        tabIndex={-1}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          void insertImageFiles(editor, files);
        }}
      />
      <LinkModal editor={editor} open={linkOpen} onClose={() => setLinkOpen(false)} />
    </>
  );
}

/** Atalhos de tamanho da imagem (% da largura do texto). */
const IMAGE_SIZES: [number, string][] = [
  [33, 'Pequena'],
  [50, 'Média'],
  [75, 'Grande'],
  [100, 'Largura total'],
];

/** Barra contextual: aparece quando há tabela, imagem ou caixa de destaque selecionada. */
function ContextBar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      table: e.isActive('table'),
      image: e.isActive('image'),
      callout: e.isActive('callout'),
      imageAttrs: e.isActive('image') ? (e.getAttributes('image') as { alt?: string | null; caption?: string | null; size?: number | null }) : null,
    }),
  });
  if (!s.table && !s.image && !s.callout) return null;
  const c = () => editor.chain().focus();
  const btn = 'btn btn-outline btn-sm h-8 min-h-8 px-2.5 text-xs';
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line bg-lilac/60 px-3 py-2 text-sm">
      {s.table ? (
        <>
          <span className="mr-1 font-medium text-ink">Tabela:</span>
          <button type="button" className={btn} onClick={() => c().addRowAfter().run()}><Rows3 aria-hidden size={14} /> Linha abaixo</button>
          <button type="button" className={btn} onClick={() => c().addColumnAfter().run()}><Columns3 aria-hidden size={14} /> Coluna à direita</button>
          <button type="button" className={btn} onClick={() => c().deleteRow().run()}>Excluir linha</button>
          <button type="button" className={btn} onClick={() => c().deleteColumn().run()}>Excluir coluna</button>
          <button type="button" className={btn} onClick={() => c().toggleHeaderRow().run()}>Cabeçalho</button>
          <button type="button" className={btn} onClick={() => c().mergeOrSplit().run()}>Mesclar/dividir células</button>
          <button type="button" className={`${btn} text-danger`} onClick={() => c().deleteTable().run()}><Trash2 aria-hidden size={14} /> Excluir tabela</button>
        </>
      ) : null}
      {s.image && s.imageAttrs ? (
        <>
          <span className="mr-1 font-medium text-ink">Imagem:</span>
          <span role="group" aria-label="Tamanho da imagem" className="flex flex-wrap gap-1">
            {IMAGE_SIZES.map(([size, name]) => (
              <button
                key={size}
                type="button"
                className={`${btn} aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white`}
                aria-pressed={s.imageAttrs?.size === size}
                onClick={() => c().updateAttributes('image', { size }).run()}
              >
                {name}
              </button>
            ))}
          </span>
          <label className="flex items-center gap-1">
            <span className="text-xs">Descrição</span>
            <input
              className="field h-8 min-h-8 w-52 py-1 text-sm"
              placeholder="O que a imagem mostra"
              defaultValue={s.imageAttrs.alt ?? ''}
              key={`alt-${s.imageAttrs.alt}`}
              onBlur={(e) => editor.chain().updateAttributes('image', { alt: e.target.value.slice(0, 300) }).run()}
            />
          </label>
          <label className="flex items-center gap-1">
            <span className="text-xs">Legenda</span>
            <input
              className="field h-8 min-h-8 w-52 py-1 text-sm"
              placeholder="Opcional"
              defaultValue={s.imageAttrs.caption ?? ''}
              key={`cap-${s.imageAttrs.caption}`}
              onBlur={(e) => editor.chain().updateAttributes('image', { caption: e.target.value.slice(0, 500) || null }).run()}
            />
          </label>
          <button type="button" className={`${btn} text-danger`} onClick={() => c().deleteSelection().run()}><Trash2 aria-hidden size={14} /> Excluir imagem</button>
          <span className="basis-full text-xs text-muted">
            Dica: arraste o quadradinho dourado no canto para mudar o tamanho. Para pôr a imagem à esquerda, no centro ou à
            direita, use os botões de alinhamento da barra acima.
          </span>
        </>
      ) : null}
      {s.callout && !s.table ? (
        <>
          <span className="mr-1 font-medium text-ink">Caixa de destaque:</span>
          <button type="button" className={btn} onClick={() => c().setCallout('info').run()}>Informação</button>
          <button type="button" className={btn} onClick={() => c().setCallout('atencao').run()}>Atenção</button>
          <button type="button" className={btn} onClick={() => c().setCallout('dica').run()}>Dica</button>
          <button type="button" className={btn} onClick={() => c().unsetCallout().run()}>Remover caixa</button>
        </>
      ) : null}
    </div>
  );
}

function LinkModal({ editor, open, onClose }: { editor: Editor; open: boolean; onClose: () => void }) {
  const current = (editor.getAttributes('link').href as string | undefined) ?? '';
  const [href, setHref] = useState(current);
  const [error, setError] = useState<string | null>(null);
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setHref(current);
      setError(null);
    }
  }
  const apply = () => {
    let value = href.trim();
    if (value && !/^(https?:|mailto:|tel:|\/|#)/i.test(value)) value = `https://${value}`;
    if (!value) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      onClose();
      return;
    }
    if (!isSafeHref(value)) {
      setError('Endereço inválido. Use um link completo (https://…), um e-mail (mailto:) ou uma página do site (/blog/…).');
      return;
    }
    const chain = editor.chain().focus().extendMarkRange('link');
    if (editor.state.selection.empty && !editor.isActive('link')) {
      chain.insertContent({ type: 'text', text: value, marks: [{ type: 'link', attrs: { href: value } }] }).run();
    } else {
      chain.setLink({ href: value }).run();
    }
    onClose();
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Link"
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-ink btn-sm" onClick={apply}>Aplicar link</button>
        </>
      }
    >
      <label className="block text-sm font-medium" htmlFor="link-href">Endereço</label>
      <input
        id="link-href"
        className="field mt-1.5"
        value={href}
        onChange={(e) => setHref(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            apply();
          }
        }}
        placeholder="https://www.gov.br/receitafederal ou /glossario/…"
        autoFocus
      />
      <p className="mt-2 text-xs text-muted">Links para outros sites abrem em nova aba. Deixe vazio para remover o link.</p>
      {error ? <p role="alert" className="mt-3 rounded-md bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
    </Modal>
  );
}
