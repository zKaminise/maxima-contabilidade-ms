import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { env } from '@/lib/env';
import type { Database } from '@/types/database';

/**
 * Cliente anônimo, sem cookies e sem sessão. Usado nas leituras públicas dentro
 * de funções com `'use cache'`: só enxerga o que as políticas RLS liberam para
 * visitantes (conteúdo publicado e configurações públicas).
 */
let client: ReturnType<typeof createClient<Database>> | null = null;

export function publicDb() {
  client ??= createClient<Database>(env.supabaseUrl, env.supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { 'x-client-info': 'maxima-site-public' } },
  });
  return client;
}
