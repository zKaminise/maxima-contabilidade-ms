import 'server-only';
import { forbidden, redirect } from 'next/navigation';
import { cache } from 'react';
import { serverDb } from '@/lib/supabase/server';
import type { AppRole } from '@/types/database';

export type Staff = { id: string; email: string; fullName: string; role: AppRole };

/**
 * Usuário logado com papel ativo no painel, ou null.
 * A sessão é validada pelo Supabase (getUser consulta o servidor de Auth).
 */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const db = await serverDb();
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) return null;
  const { data: profile } = await db
    .from('profiles')
    .select('full_name, role, active')
    .eq('id', auth.user.id)
    .maybeSingle();
  if (!profile?.role || !profile.active) return null;
  return { id: auth.user.id, email: auth.user.email ?? '', fullName: profile.full_name || auth.user.email || '', role: profile.role };
});

/** Exige login com papel ativo; caso contrário manda para o login. */
export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) {
    const db = await serverDb();
    const { data } = await db.auth.getUser();
    // Logado, mas sem papel: não é falha de login, é falta de permissão.
    if (data.user) forbidden();
    redirect('/admin/login');
  }
  return staff;
}

export async function requireAdmin(): Promise<Staff> {
  const staff = await requireStaff();
  if (staff.role !== 'admin') forbidden();
  return staff;
}

/** Versão para Server Actions: lança erro amigável em vez de redirecionar. */
export async function assertStaff(adminOnly = false): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) throw new ActionError('Sua sessão expirou. Entre novamente para continuar.');
  if (adminOnly && staff.role !== 'admin') throw new ActionError('Somente administradores podem fazer isso.');
  return staff;
}

export class ActionError extends Error {}
