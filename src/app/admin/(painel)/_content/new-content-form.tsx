'use client';

import { useActionState, useState } from 'react';
import { Plus } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import type { ContentKind } from '@/types/database';
import { createContentAction, type CreateState } from './actions';

/** Botão "Novo" que pede só o título e abre o editor. */
export function NewContentButton({ kind }: { kind: ContentKind }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<CreateState, FormData>(createContentAction.bind(null, kind), null);
  const isArticle = kind === 'article';
  return (
    <>
      <button type="button" className="btn btn-ink" onClick={() => setOpen(true)}>
        <Plus aria-hidden size={18} /> {isArticle ? 'Novo artigo' : 'Novo termo'}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={isArticle ? 'Novo artigo' : 'Novo termo do glossário'} size="sm">
        <form action={action}>
          <label htmlFor="new-title" className="block text-sm font-medium">
            {isArticle ? 'Título do artigo' : 'Título da página'}
          </label>
          <input
            id="new-title"
            name="title"
            className="field mt-1.5"
            required
            maxLength={200}
            autoFocus
            placeholder={isArticle ? 'Ex.: Como declarar o Imposto de Renda 2027' : 'Ex.: O que é pró-labore?'}
          />
          <p className="mt-2 text-xs text-muted">
            Você pode mudar o título depois. O conteúdo começa como rascunho e só aparece no site quando for publicado.
          </p>
          {state?.error ? (
            <p role="alert" className="mt-3 rounded bg-danger-bg px-3 py-2 text-sm text-danger">{state.error}</p>
          ) : null}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>Cancelar</button>
            <button type="submit" className="btn btn-ink btn-sm" disabled={pending}>
              {pending ? 'Criando…' : 'Criar e abrir o editor'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
