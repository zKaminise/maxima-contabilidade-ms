import type { SupabaseClient } from '@supabase/supabase-js';
import { chooseCover } from '@/lib/content/covers';
import type { Database, Json } from '@/types/database';
import { RobotError, type Category, type Writer } from './ai';
import { toArticleData } from './article';
import { loadCovers } from './covers';
import { fetchFullText, fetchNews, MIN_SOURCE_CHARS, type NewsItem } from './sources';

type Db = SupabaseClient<Database>;
type Start = { stop?: string; run_id: number; remaining: number; known_urls: string[]; recent_titles: string[]; categories: Category[] };
export type RunResult = { created: number; published: number; message: string; failed: boolean };

const STOP: Record<string, string> = {
  desligado: 'A busca diária está desligada.',
  ocupado: 'Já existe uma busca em andamento. Espere alguns minutos.',
  limite: 'O máximo de artigos de hoje já foi atingido.',
  fila: 'Há 60 sugestões esperando resposta. Aprove ou negue algumas para o robô continuar.',
};

/** Quantas notícias a IA avalia por busca e quantos artigos escreve ao mesmo tempo. */
const MAX_CANDIDATES = 40;
const PARALLEL = 5;
/** Não começa artigo novo depois disso: a função da Vercel é encerrada aos 300 s. */
const TIME_BUDGET_MS = 170_000;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export async function runRobot(
  { db, secret, writer, origin }: { db: Db; secret: string; writer: Writer; origin: 'agenda' | 'painel' },
  io = { fetchNews, fetchFullText, loadCovers, now: () => new Date() },
): Promise<RunResult> {
  const started = io.now().getTime();
  const { data, error } = await db.rpc('blog_robot_start', { p_secret: secret, p_origin: origin });
  if (error) throw error;
  const ctx = data as unknown as Start;
  if (ctx.stop) return { created: 0, published: 0, message: STOP[ctx.stop] ?? 'Nada a fazer agora.', failed: false };

  let found = 0;
  let created = 0;
  let published = 0;
  let message = '';
  let failed = false;

  const skip = async (items: { item: NewsItem; note: string }[]) => {
    if (!items.length) return;
    const { error: skipError } = await db.rpc('blog_robot_skip', {
      p_secret: secret,
      p_items: items.map(({ item, note }) => ({ url: item.url, title: item.title, source: item.source, published_at: item.publishedAt, note })),
    });
    if (skipError) console.warn('[robo-do-blog] não guardou as notícias descartadas:', skipError.code);
  };

  try {
    const news = await io.fetchNews(io.now());
    if (news.failed.length) console.warn('[robo-do-blog] fontes fora do ar:', news.failed.join(', '));
    const known = new Set(ctx.known_urls);
    const fresh = news.items.filter((i) => !known.has(i.url)).slice(0, MAX_CANDIDATES);
    found = fresh.length;

    if (!news.items.length && news.failed.length) throw new RobotError('Não foi possível ler as fontes de notícias agora. O robô tenta de novo na próxima busca.');

    if (fresh.length) {
      const choices = await writer.pick(fresh, ctx.recent_titles, ctx.categories);
      const byUrl = new Map(fresh.map((i) => [i.url, i]));
      await skip(choices.filter((c) => !c.relevant).map((c) => ({ item: byUrl.get(c.url)!, note: c.reason })));

      const queue = choices.filter((c) => c.relevant).sort((a, b) => b.score - a.score);
      let slots = ctx.remaining;
      const covers = queue.length ? await io.loadCovers(db) : { ids: new Map<string, string>(), recent: [] };
      const used = new Set(covers.recent);

      const worker = async () => {
        while (queue.length && slots > 0 && io.now().getTime() - started < TIME_BUDGET_MS) {
          const choice = queue.shift()!;
          const item = byUrl.get(choice.url)!;
          slots--;
          const saved = await writeOne(item, ctx.categories.find((c) => c.slug === choice.category)?.id ?? null);
          if (saved === 'limite') return void (slots = 0);
          if (saved === null) slots++;
          else {
            created++;
            if (saved) published++;
          }
        }
      };

      /** true/false = salvo (publicado ou não); null = esta notícia não rendeu artigo. */
      const writeOne = async (item: NewsItem, categoryId: string | null): Promise<boolean | null | 'limite'> => {
        let text: string;
        try {
          text = await io.fetchFullText(item);
        } catch (e) {
          console.warn('[robo-do-blog] não abriu', item.url, e instanceof Error ? e.message : '');
          return null;
        }
        if (text.length < MIN_SOURCE_CHARS) {
          await skip([{ item, note: 'Notícia curta demais para virar artigo.' }]);
          return null;
        }
        const written = await writer.write(item, text, io.now(), [...used]);
        if (!written) {
          await skip([{ item, note: 'A IA não conseguiu escrever este artigo.' }]);
          return null;
        }
        if ('refused' in written) {
          await skip([{ item, note: written.refused || 'Sem informação suficiente.' }]);
          return null;
        }
        const article = toArticleData(written.draft, item, categoryId, io.now());
        // Todo artigo sai com foto. Se ela ainda não está na biblioteca, o site escolhe uma pelo título.
        const cover = chooseCover(written.draft.capa, { ...article, category: ctx.categories.find((c) => c.id === categoryId)?.name }, used);
        used.add(cover.id);
        const coverId = covers.ids.get(cover.id);
        const { data: result, error: saveError } = await db.rpc('blog_robot_save', {
          p_secret: secret,
          p_source: { url: item.url, title: item.title, source: item.source, published_at: item.publishedAt },
          p_data: { ...article, ...(coverId ? { cover_image_id: coverId, cover_alt: cover.alt } : {}) } as unknown as Json,
          p_note: written.problems.length ? `Confira antes de publicar: ${written.problems.join('; ')}.`.slice(0, 500) : undefined,
        });
        if (saveError) throw saveError;
        const r = result as { saved: boolean; published?: boolean; reason?: string };
        return r.saved ? r.published === true : r.reason === 'limite' ? 'limite' : null;
      };

      const settled = await Promise.allSettled(Array.from({ length: Math.min(PARALLEL, slots) }, worker));
      const broken = settled.find((s) => s.status === 'rejected');
      if (broken) throw broken.reason;
    }
    message = created
      ? `${plural(created, 'artigo escrito', 'artigos escritos')}${published ? `, ${plural(published, 'publicado', 'publicados')} automaticamente` : ''}.`
      : 'Nenhuma notícia nova que valha um artigo agora.';
  } catch (e) {
    failed = true;
    if (!(e instanceof RobotError)) console.error('[robo-do-blog]', e);
    message = e instanceof RobotError ? e.message : 'A busca parou por um erro inesperado. O robô tenta de novo na próxima vez.';
    if (created) message = `${plural(created, 'artigo escrito', 'artigos escritos')} antes de parar. ${message}`;
  }

  const { error: finishError } = await db.rpc('blog_robot_finish', {
    p_secret: secret,
    p_run_id: ctx.run_id,
    p_result: { found, created, published, message, failed, input_tokens: writer.usage.input, output_tokens: writer.usage.output },
  });
  if (finishError) console.warn('[robo-do-blog] não registrou o fim da busca:', finishError.code);
  return { created, published, message, failed };
}
