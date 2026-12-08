'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import type { ContentKind } from '@/types/database';
import { deleteContentAction } from './actions';

/** Botão de excluir direto na lista do Blog ou do Glossário, com confirmação. */
export function DeleteRowButton({ kind, id, label, live }: { kind: ContentKind; id: string; label: string; live: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const noun = kind === 'article' ? 'artigo' : 'termo';

  const confirm = () =>
    start(async () => {
      const result = await deleteContentAction(kind, id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(kind === 'article' ? 'Artigo excluído.' : 'Termo excluído.');
      setOpen(false);
      router.refresh();
    });

  return (
    <>
      <button type="button" className="btn btn-outline btn-sm text-danger" onClick={() => setOpen(true)}>
        <Trash2 aria-hidden size={14} />
        <span className="sr-only">Excluir {label}</span>
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Excluir ${noun}`}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>Cancelar</button>
            <button type="button" className="btn btn-danger btn-sm" onClick={confirm} disabled={busy}>
              <Trash2 aria-hidden size={16} /> {busy ? 'Excluindo…' : 'Excluir'}
            </button>
          </>
        }
      >
        <p>
          Excluir <strong>“{label}”</strong>?
        </p>
        <p className="mt-2 text-sm text-muted">
          {live ? 'Ele sai do site na hora e ' : 'Ele '}some da lista do painel. Se precisar de volta, o responsável técnico consegue recuperar.
        </p>
      </Modal>
    </>
  );
}
