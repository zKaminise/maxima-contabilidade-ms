import { publicDb } from '@/lib/supabase/public';
import { isBot, parseVisit } from '@/lib/site/visits';

const done = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

/** Soma 1 no contador do dia. Só conta em produção; nunca grava IP nem navegador. */
export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== 'production') return done();
  if (request.headers.get('sec-fetch-site') !== 'same-origin' || isBot(request.headers.get('user-agent'))) return done();
  // Quem está logado no painel (a própria equipe) não entra na conta.
  if (request.headers.get('cookie')?.includes('-auth-token')) return done();
  const raw = await request.text().catch(() => '');
  if (raw.length > 400) return done();
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return done();
  }
  const visit = parseVisit(body);
  if (visit) {
    const { error } = await publicDb().rpc('track_visit', { p_kind: visit.kind, p_detail: visit.detail });
    if (error) console.warn('[contador]', error.code);
  }
  return done();
}
