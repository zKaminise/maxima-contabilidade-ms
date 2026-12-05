'use server';

import { updateTag } from 'next/cache';
import { z } from 'zod';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { SLUG_PATTERN, slugify } from '@/lib/content/text';
import { TAGS } from '@/lib/data/content';
import { serverDb } from '@/lib/supabase/server';

const schema = z.object({
  name: z.string().trim().min(2, 'Informe o nome da categoria.').max(80, 'Nome muito longo (máximo de 80 caracteres).'),
  slug: z.string().trim().max(80).default(''),
  description: z.string().trim().max(300, 'Descrição muito longa (máximo de 300 caracteres).').default(''),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

function invalidate() {
  updateTag(TAGS.categories);
  updateTag(TAGS.articles);
}

export async function saveCategoryAction(id: string | null, raw: unknown): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
    const data = parsed.data;
    const slug = data.slug ? data.slug : slugify(data.name, 80);
    if (!SLUG_PATTERN.test(slug)) throw new ActionError('Endereço inválido. Use letras minúsculas sem acento, números e hífens.');
    const row = { name: data.name, slug, description: data.description || null, sort_order: data.sort_order };
    const db = await serverDb();
    const { error } = id
      ? await db.from('categories').update(row).eq('id', id)
      : await db.from('categories').insert({ ...row, content_type: 'article' });
    if (error) throw error;
    invalidate();
    return undefined;
  });
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff(true);
    const db = await serverDb();
    // Os artigos da categoria ficam "sem categoria" (on delete set null).
    const { error } = await db.from('categories').delete().eq('id', id);
    if (error) throw error;
    invalidate();
    return undefined;
  });
}
