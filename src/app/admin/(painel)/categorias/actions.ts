'use server';

import { updateTag } from 'next/cache';
import { z } from 'zod';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { slugify } from '@/lib/content/text';
import { TAGS } from '@/lib/data/content';
import { serverDb } from '@/lib/supabase/server';

const schema = z.object({
  name: z.string().trim().min(2, 'Informe o nome da categoria.').max(80, 'Nome muito longo (máximo de 80 caracteres).'),
  description: z.string().trim().max(300, 'Descrição muito longa (máximo de 300 caracteres).').default(''),
});

const DUPLICATE = 'Já existe uma categoria com esse nome. Use outro nome.';

function invalidate() {
  updateTag(TAGS.categories);
  updateTag(TAGS.articles);
}

/** O endereço (usado em /blog?categoria=…) sai sempre do nome; a cliente não precisa vê-lo. */
export async function saveCategoryAction(id: string | null, raw: unknown): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
    const data = parsed.data;
    const slug = slugify(data.name, 80);
    if (!slug) throw new ActionError('Use letras ou números no nome da categoria.');
    const db = await serverDb();
    let sameQuery = db.from('categories').select('id').eq('content_type', 'article').eq('slug', slug).limit(1);
    if (id) sameQuery = sameQuery.neq('id', id);
    const { data: same, error: sameError } = await sameQuery;
    if (sameError) throw sameError;
    if (same?.length) throw new ActionError(DUPLICATE);
    const row = { name: data.name, slug, description: data.description || null };
    let error;
    if (id) {
      ({ error } = await db.from('categories').update(row).eq('id', id));
    } else {
      // Categoria nova entra no fim da lista.
      const { data: last } = await db.from('categories').select('sort_order').eq('content_type', 'article').order('sort_order', { ascending: false }).limit(1);
      ({ error } = await db.from('categories').insert({ ...row, content_type: 'article', sort_order: (last?.[0]?.sort_order ?? 0) + 10 }));
    }
    if (error) throw error.code === '23505' ? new ActionError(DUPLICATE) : error;
    invalidate();
    return undefined;
  });
}

/** Grava a nova ordem depois de arrastar (ou usar as setas). */
export async function reorderCategoriesAction(ids: string[]): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const list = z.array(z.uuid()).max(200).safeParse(ids);
    if (!list.success || new Set(list.data).size !== list.data.length) throw new ActionError('Ordem inválida. Recarregue a página e tente de novo.');
    const db = await serverDb();
    const results = await Promise.all(list.data.map((cid, i) => db.from('categories').update({ sort_order: (i + 1) * 10 }).eq('id', cid)));
    const failed = results.find((r) => r.error);
    if (failed?.error) throw failed.error;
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
