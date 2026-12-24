import { revalidateTag } from 'next/cache';
import { handleSchedule } from '@vercel/schedules';
import { TAGS } from '@/lib/data/content';
import { createWriter } from '@/lib/robot/ai';
import { runRobot } from '@/lib/robot/run';
import { robotSecret } from '@/lib/robot/secret';
import { publicDb } from '@/lib/supabase/public';

export const maxDuration = 300;

/**
 * Busca agendada (vercel.json → schedules). É uma função privada: só o agendador da Vercel
 * a chama, não existe endereço público. Mesmo assim, o banco só aceita com o segredo.
 */
export const POST = handleSchedule(async () => {
  const secret = robotSecret();
  if (!secret) return console.info('[robo-do-blog] sem ANTHROPIC_API_KEY, nada a fazer');
  const db = publicDb();
  const { data: connected } = await db.rpc('blog_robot_connected', { p_secret: secret });
  if (!connected) return console.info('[robo-do-blog] robô não conectado: salve as regras em /admin/sugestoes');
  const result = await runRobot({ db, secret, writer: createWriter(process.env.ANTHROPIC_API_KEY!.trim()), origin: 'agenda' });
  if (result.published) revalidateTag(TAGS.articles, { expire: 0 });
  console.info('[robo-do-blog]', result.message);
});
