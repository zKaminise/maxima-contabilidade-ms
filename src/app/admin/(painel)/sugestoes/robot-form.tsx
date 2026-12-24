'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Search } from 'lucide-react';
import { runRobotNowAction, saveRobotRulesAction, type RobotRules } from './actions';

export function RunNowButton({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const run = () =>
    start(async () => {
      const r = await runRobotNowAction().catch(() => ({ ok: false as const, error: 'A busca demorou mais do que o esperado. Recarregue a página em alguns minutos para ver o que chegou.' }));
      if (!r.ok) toast.error(r.error);
      else if (r.data.failed) toast.error(r.data.message);
      else if (r.data.created) toast.success(r.data.message);
      else toast.info(r.data.message);
      router.refresh();
    });
  return (
    <div className="flex flex-col items-start gap-1.5">
      <button type="button" className="btn btn-ink min-h-11" onClick={run} disabled={busy || disabled}>
        <Search aria-hidden size={18} /> {busy ? 'Buscando e escrevendo…' : 'Buscar notícias agora'}
      </button>
      <p role="status" className="text-xs text-muted">{busy ? 'Pode levar até 4 minutos. Deixe esta página aberta.' : ''}</p>
    </div>
  );
}

export function RobotForm({ initial, canEdit, mustSave }: { initial: RobotRules; canEdit: boolean; mustSave: boolean }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const set = (patch: Partial<RobotRules>) => {
    setV({ ...v, ...patch });
    setDirty(true);
  };
  const save = () =>
    start(async () => {
      const r = await saveRobotRulesAction(v);
      if (!r.ok) return setError(r.error);
      setError(null);
      setDirty(false);
      toast.success('Regras salvas.');
      router.refresh();
    });

  return (
    <section className="rounded-md border border-line bg-white p-5" aria-labelledby="regras">
      <h2 id="regras" className="font-sans text-base font-semibold text-ink">Regras do robô</h2>
      <fieldset disabled={!canEdit || busy} className="mt-4 space-y-5">
        <legend className="sr-only">Regras do robô</legend>
        <Toggle
          label="Buscar notícias todos os dias"
          hint="Às 7h, 12h e 17h. Desligado, o robô só trabalha quando você clica em “Buscar notícias agora”."
          checked={v.enabled}
          onChange={(enabled) => set({ enabled })}
        />
        <div>
          <label htmlFor="max-dia" className="block text-sm font-medium text-ink">Máximo de artigos por dia</label>
          <input
            id="max-dia"
            type="number"
            inputMode="numeric"
            min={1}
            max={30}
            step={1}
            className="field mt-1 max-w-28"
            aria-describedby="max-dia-dica"
            aria-invalid={error ? true : undefined}
            value={v.daily_limit}
            onChange={(e) => set({ daily_limit: e.target.value })}
          />
          <p id="max-dia-dica" className="mt-1 text-xs text-muted">De 1 a 30. Em dia de pouca notícia, ele escreve menos.</p>
        </div>
        <Toggle
          label="Publicar sem a minha aprovação"
          hint={
            v.auto_publish
              ? 'Os artigos vão direto para o site. Se a conferência automática achar um número que não está na notícia ou um trecho copiado, o artigo fica aqui esperando você.'
              : 'Os artigos ficam nesta página até você aprovar, editar ou negar.'
          }
          checked={v.auto_publish}
          onChange={(auto_publish) => set({ auto_publish })}
        />
      </fieldset>
      {error ? <p role="alert" className="mt-4 rounded bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
      {canEdit ? (
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
          {dirty ? <span className="text-sm text-gold-text">Alterações não salvas</span> : null}
          <button type="button" className="btn btn-ink min-h-11" onClick={save} disabled={busy || (!dirty && !mustSave)}>
            {busy ? 'Salvando…' : 'Salvar regras'}
          </button>
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted">Só o administrador muda as regras.</p>
      )}
    </section>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full bg-line-strong p-0.5 transition-colors peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-text peer-checked:[&>span]:translate-x-5"
      >
        <span className="size-5 rounded-full bg-white transition-transform" />
      </span>
      <span className="text-sm">
        <span className="block font-medium text-ink">{label}</span>
        <span className="mt-0.5 block text-xs text-muted">{hint}</span>
      </span>
    </label>
  );
}
