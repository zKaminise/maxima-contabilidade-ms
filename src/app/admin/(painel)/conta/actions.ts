'use server';

import { z } from 'zod';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { serverDb } from '@/lib/supabase/server';

export async function updateNameAction(name: string): Promise<ActionResult> {
  return runAction(async () => {
    const me = await assertStaff();
    const parsed = z.string().trim().min(2, 'Informe seu nome.').max(120, 'Nome muito longo.').safeParse(name);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
    const db = await serverDb();
    const { error } = await db.from('profiles').update({ full_name: parsed.data }).eq('id', me.id);
    if (error) throw error;
    return undefined;
  });
}
