'use server';

import { updateTag } from 'next/cache';
import { z } from 'zod';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { TAGS } from '@/lib/data/content';
import { serverDb } from '@/lib/supabase/server';

const schema = z.object({
  section: z.enum(['links-uteis', 'certidoes', 'conselhos']),
  group_name: z.string().trim().min(1, 'Informe o grupo.').max(120, 'Nome do grupo muito longo.'),
  title: z.string().trim().min(2, 'Informe o nome do link.').max(200, 'Nome muito longo.'),
  url: z
    .string()
    .trim()
    .max(2048)
    .refine((v) => /^https?:\/\/[^\s]+$/i.test(v), 'O endereço deve começar com https:// (ou http://).'),
  description: z.string().trim().max(300, 'Descrição muito longa.').default(''),
  uf: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => v === '' || /^[A-Z]{2}$/.test(v), 'UF deve ter duas letras, como MS.')
    .default(''),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  active: z.boolean().default(true),
});

export async function saveLinkAction(id: string | null, raw: unknown): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
    const d = parsed.data;
    const row = { ...d, description: d.description || null, uf: d.uf || null };
    const db = await serverDb();
    const { error } = id ? await db.from('useful_links').update(row).eq('id', id) : await db.from('useful_links').insert(row);
    if (error) throw error;
    updateTag(TAGS.links);
    return undefined;
  });
}

export async function deleteLinkAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const { error } = await db.from('useful_links').delete().eq('id', id);
    if (error) throw error;
    updateTag(TAGS.links);
    return undefined;
  });
}
