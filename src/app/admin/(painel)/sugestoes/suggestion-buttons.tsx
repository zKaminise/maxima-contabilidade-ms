'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Check, Pencil, X } from 'lucide-react';
import { Modal } from '@/components/admin/modal';
import { approveSuggestionAction, denySuggestionAction } from './actions';

/** Aprovar publica na hora, Editar abre o editor de artigos e Negar exclui o rascunho. */
export function SuggestionButtons({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [busy, start] = useTransition();

  const approve = () =>
    start(async () => {
      const r = await approveSuggestionAction(id);
      if (!r.ok) return void toast.error(r.error);
      toast.success('Artigo publicado no blog.');
      router.refresh();
    });
  const deny = () =>
    start(async () => {
      const r = await denySuggestionAction(id);
      if (!r.ok) return void toast.error(r.error);
      setAsking(false);
      toast.success('Sugestão negada e excluída.');
      router.refresh();
    });

  return (
    <div className="grid grid-cols-3 gap-2 sm:flex">
      <button type="button" className="btn btn-ink min-h-11 max-sm:gap-1.5 max-sm:px-1.5 max-sm:text-sm [&>svg]:shrink-0" onClick={approve} disabled={busy}>
        <Check aria-hidden size={18} /> Aprovar <span className="sr-only">e publicar {title}</span>
      </button>
      <Link href={`/admin/blog/${id}`} className="btn btn-outline min-h-11 max-sm:gap-1.5 max-sm:px-1.5 max-sm:text-sm [&>svg]:shrink-0">
        <Pencil aria-hidden size={16} /> Editar <span className="sr-only">{title}</span>
      </Link>
      <button type="button" className="btn btn-outline min-h-11 text-danger max-sm:gap-1.5 max-sm:px-1.5 max-sm:text-sm [&>svg]:shrink-0" onClick={() => setAsking(true)} disabled={busy}>
        <X aria-hidden size={18} /> Negar <span className="sr-only">{title}</span>
      </button>
      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        title="Negar sugestão"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-outline min-h-11" onClick={() => setAsking(false)}>Cancelar</button>
            <button type="button" className="btn btn-danger min-h-11" onClick={deny} disabled={busy}>{busy ? 'Excluindo…' : 'Negar e excluir'}</button>
          </>
        }
      >
        <p>
          Excluir <strong>“{title}”</strong>?
        </p>
        <p className="mt-2 text-sm text-muted">Ela não vai para o site, e o robô não sugere esta notícia de novo.</p>
      </Modal>
    </div>
  );
}
