'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { AppRole } from '@/types/database';
import { updateUserAccessAction } from './actions';

export type UserItem = { id: string; email: string; full_name: string; role: AppRole | null; active: boolean; last_sign_in_at: string | null };

export function UsersTable({ users, meId }: { users: UserItem[]; meId: string }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, start] = useTransition();

  const change = (u: UserItem, role: AppRole | 'none', active: boolean) => {
    if (role !== 'admin' && u.role === 'admin' && !window.confirm(`Tirar o acesso de administrador de ${u.full_name || u.email}?`)) return;
    setBusyId(u.id);
    start(async () => {
      const r = await updateUserAccessAction({ id: u.id, role, active });
      setBusyId(null);
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success('Acesso atualizado.');
      router.refresh();
    });
  };

  return (
    <div className="overflow-x-auto rounded-md border border-line bg-white">
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="border-b border-line bg-paper text-xs text-muted">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Pessoa</th>
            <th scope="col" className="px-4 py-3 font-medium">Papel</th>
            <th scope="col" className="px-4 py-3 font-medium">Acesso ao painel</th>
            <th scope="col" className="px-4 py-3 font-medium">Último acesso</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((u) => {
            const isMe = u.id === meId;
            const busy = busyId === u.id;
            return (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{u.full_name || 'Sem nome'}{isMe ? <span className="ml-2 text-xs text-muted">(você)</span> : null}</p>
                  <p className="text-xs text-muted">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <label className="sr-only" htmlFor={`role-${u.id}`}>Papel de {u.email}</label>
                  <select
                    id={`role-${u.id}`}
                    className="field py-1.5 text-sm"
                    value={u.role ?? 'none'}
                    disabled={isMe || busy}
                    onChange={(e) => change(u, e.target.value as AppRole | 'none', u.active)}
                  >
                    <option value="none">Sem acesso</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Administrador</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <label className="inline-flex min-h-10 items-center gap-2">
                    <input
                      type="checkbox"
                      className="size-4 accent-[var(--ink)]"
                      checked={u.active}
                      disabled={isMe || busy}
                      onChange={(e) => change(u, u.role ?? 'none', e.target.checked)}
                    />
                    {u.active ? 'Ativo' : 'Bloqueado'}
                  </label>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">
                  {u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Nunca entrou'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
