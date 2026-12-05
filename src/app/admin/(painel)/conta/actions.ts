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

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(12, 'A senha precisa ter pelo menos 12 caracteres.')
      .max(128, 'Senha muito longa.')
      .refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), 'Use letras e números na senha.'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: 'As duas senhas não são iguais.', path: ['confirm'] });

export async function updatePasswordAction(raw: unknown): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const parsed = passwordSchema.safeParse(raw);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
    const db = await serverDb();
    const { error } = await db.auth.updateUser({ password: parsed.data.password });
    if (error) {
      if (/reauthentication|recent/i.test(error.message)) throw new ActionError('Por segurança, saia e entre de novo no painel antes de trocar a senha.');
      if (/same|different/i.test(error.message)) throw new ActionError('A nova senha precisa ser diferente da atual.');
      if (/weak|pwned|leaked/i.test(error.message)) throw new ActionError('Essa senha é fraca ou já apareceu em vazamentos. Escolha outra.');
      throw new ActionError('Não foi possível trocar a senha. Tente de novo.');
    }
    return undefined;
  });
}
