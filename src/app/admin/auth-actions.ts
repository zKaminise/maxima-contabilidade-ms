'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { serverDb } from '@/lib/supabase/server';

export type AuthFormState = { error?: string; email?: string };

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe a senha.'),
  next: z.string().optional(),
});

function safeNext(next?: string) {
  return next && next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin';
}

export async function signInAction(_: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message, email: String(formData.get('email') ?? '') };
  const db = await serverDb();
  const { error } = await db.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error) {
    const tooMany = error.status === 429;
    return {
      error: tooMany
        ? 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.'
        : 'E-mail ou senha incorretos. Confira os dados e tente de novo.',
      email: parsed.data.email,
    };
  }
  redirect(safeNext(parsed.data.next));
}

export async function signOutAction() {
  const db = await serverDb();
  await db.auth.signOut();
  redirect('/admin/login');
}
