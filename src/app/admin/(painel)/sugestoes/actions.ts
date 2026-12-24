'use server';

import { updateTag } from 'next/cache';
import { z } from 'zod';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { publishProblems } from '@/lib/content/schemas';
import { TAGS } from '@/lib/data/content';
import { REDIRECTS_TAG } from '@/lib/data/redirects';
import { createWriter } from '@/lib/robot/ai';
import { registerCovers } from '@/lib/robot/covers';
import { runRobot, type RunResult } from '@/lib/robot/run';
import { robotSecret, robotSecretHash } from '@/lib/robot/secret';
import { publicDb } from '@/lib/supabase/public';
import { serverDb } from '@/lib/supabase/server';

const rulesSchema = z.object({
  enabled: z.boolean(),
  auto_publish: z.boolean(),
  daily_limit: z.coerce
    .number('Informe quantos artigos por dia.')
    .int('Use um número inteiro de artigos por dia.')
    .min(1, 'O mínimo é 1 artigo por dia.')
    .max(30, 'O máximo é 30 artigos por dia.'),
});

export type RobotRules = { enabled: boolean; auto_publish: boolean; daily_limit: number | string };

const idSchema = z.uuid();

function articleId(raw: unknown): string {
  const id = idSchema.safeParse(raw);
  if (!id.success) throw new ActionError('Sugestão não encontrada. Recarregue a página.');
  return id.data;
}

/** Salva as regras e conecta o robô: guarda no banco só o hash do segredo dele. */
export async function saveRobotRulesAction(raw: RobotRules): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff(true);
    const rules = rulesSchema.safeParse(raw);
    if (!rules.success) throw new ActionError(rules.error.issues[0].message);
    const db = await serverDb();
    const { error } = await db.rpc('save_blog_robot', {
      p_enabled: rules.data.enabled,
      p_auto_publish: rules.data.auto_publish,
      p_daily_limit: rules.data.daily_limit,
      p_secret_hash: robotSecretHash() ?? undefined,
    });
    if (error) throw error;
    await registerCovers(db);
    return undefined;
  });
}

/** Busca na hora. Pode levar alguns minutos (limite em maxDuration, na página). */
export async function runRobotNowAction(): Promise<ActionResult<RunResult>> {
  return runAction(async () => {
    await assertStaff();
    const secret = robotSecret();
    if (!secret) throw new ActionError('Falta configurar a chave da IA.');
    const db = publicDb();
    const { data: connected, error } = await db.rpc('blog_robot_connected', { p_secret: secret });
    if (error) throw error;
    if (!connected) throw new ActionError('Salve as regras uma vez para ligar o robô e tente de novo.');
    await registerCovers(await serverDb());
    const result = await runRobot({ db, secret, writer: createWriter(process.env.ANTHROPIC_API_KEY!.trim()), origin: 'painel' });
    if (result.published) updateTag(TAGS.articles);
    return result;
  });
}

export async function approveSuggestionAction(rawId: string): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const id = articleId(rawId);
    const db = await serverDb();
    const { data: article, error: readError } = await db.from('articles').select('excerpt, content_text').eq('id', id).is('deleted_at', null).maybeSingle();
    if (readError) throw readError;
    if (!article) throw new ActionError('Sugestão não encontrada. Recarregue a página.');
    const problems = publishProblems('article', article);
    if (problems.length) throw new ActionError(`${problems.join(' ')} Use o botão Editar.`);
    const { error } = await db.rpc('approve_suggestion', { p_article_id: id });
    if (error) throw error;
    updateTag(TAGS.articles);
    updateTag(REDIRECTS_TAG);
    return undefined;
  });
}

export async function denySuggestionAction(rawId: string): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const { error } = await db.rpc('deny_suggestion', { p_article_id: articleId(rawId) });
    if (error) throw error;
    return undefined;
  });
}
