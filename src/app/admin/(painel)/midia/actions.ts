'use server';

import { updateTag } from 'next/cache';
import { z } from 'zod';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { TAGS } from '@/lib/data/content';
import { serverDb } from '@/lib/supabase/server';

const mediaSchema = z.object({
  alt_text: z.string().trim().min(1, 'Escreva o texto alternativo.').max(300, 'Texto alternativo muito longo (máximo de 300 caracteres).'),
  caption: z.string().trim().max(300, 'Legenda muito longa.').default(''),
  source: z.string().trim().max(300, 'Fonte muito longa.').default(''),
  license: z.string().trim().max(200, 'Licença muito longa.').default(''),
});

const uuid = z.string().regex(/^[0-9a-f-]{36}$/i);

export async function updateMediaAction(id: string, raw: unknown): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    if (!uuid.safeParse(id).success) throw new ActionError('Imagem inválida.');
    const parsed = mediaSchema.safeParse(raw);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
    const { alt_text, caption, source, license } = parsed.data;
    const db = await serverDb();
    const { error } = await db
      .from('media_assets')
      .update({ alt_text, caption: caption || null, source: source || null, license: license || null })
      .eq('id', id);
    if (error) throw error;
    updateTag(TAGS.media);
    return undefined;
  });
}

export type MediaUsage = { kind: 'article' | 'glossary_term'; id: string; title: string; status: string }[];

export async function mediaUsageAction(id: string): Promise<ActionResult<MediaUsage>> {
  return runAction(async () => {
    await assertStaff();
    if (!uuid.safeParse(id).success) throw new ActionError('Imagem inválida.');
    const db = await serverDb();
    const { data, error } = await db.rpc('media_usage', { p_id: id });
    if (error) throw error;
    return data ?? [];
  });
}

/** Exclui a imagem do Storage e da biblioteca, se não estiver em uso. */
export async function deleteMediaAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    if (!uuid.safeParse(id).success) throw new ActionError('Imagem inválida.');
    const db = await serverDb();
    const { data: usage, error: usageError } = await db.rpc('media_usage', { p_id: id });
    if (usageError) throw usageError;
    if (usage?.length) {
      throw new ActionError(`Esta imagem está em uso em ${usage.length === 1 ? '1 conteúdo' : `${usage.length} conteúdos`}. Troque ou remova a imagem desses conteúdos antes de excluir.`);
    }
    const { data: asset, error } = await db.from('media_assets').select('bucket, storage_path').eq('id', id).maybeSingle();
    if (error) throw error;
    if (!asset) throw new ActionError('Imagem não encontrada. Ela pode já ter sido excluída.');
    const { error: storageError } = await db.storage.from(asset.bucket).remove([asset.storage_path]);
    if (storageError) throw new ActionError('Não foi possível remover o arquivo. Tente de novo.');
    const { error: deleteError } = await db.from('media_assets').delete().eq('id', id);
    if (deleteError) throw deleteError;
    updateTag(TAGS.media);
    return undefined;
  });
}
