'use server';

import { z } from 'zod';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { serverDb } from '@/lib/supabase/server';

const schema = z.object({
  id: z.string().regex(/^[0-9a-f-]{36}$/i),
  role: z.enum(['admin', 'editor', 'none']),
  active: z.boolean(),
});

/** Altera papel e acesso de outra pessoa. O banco impede alterar o próprio papel. */
export async function updateUserAccessAction(raw: unknown): Promise<ActionResult> {
  return runAction(async () => {
    const me = await assertStaff(true);
    const parsed = schema.safeParse(raw);
    if (!parsed.success) throw new ActionError('Dados inválidos.');
    const { id, role, active } = parsed.data;
    if (id === me.id) throw new ActionError('Você não pode alterar o seu próprio acesso. Peça a outro administrador.');
    const db = await serverDb();
    const { error } = await db.from('profiles').update({ role: role === 'none' ? null : role, active }).eq('id', id);
    if (error) throw error;
    return undefined;
  });
}
