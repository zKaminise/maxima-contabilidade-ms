import type { EmailOtpType } from '@supabase/supabase-js';
import { type NextRequest, NextResponse } from 'next/server';
import { serverDb } from '@/lib/supabase/server';

/**
 * Destino dos links enviados por e-mail (recuperação de senha e convite).
 * Valida o token no Supabase e abre a página de conta para definir a senha.
 *
 * Aceita os dois formatos:
 * - modelo próprio (exige SMTP próprio no Supabase):
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type={{ .Type }}&next=/admin/conta
 * - modelo padrão: a recuperação pedida em /admin/recuperar-senha chega aqui com `code`
 *   (só vale no mesmo navegador em que foi pedida). O convite padrão chega com "#" na
 *   página inicial e é tratado em /auth/callback.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const code = searchParams.get('code');
  const nextParam = searchParams.get('next') ?? '/admin/conta';
  const next = nextParam.startsWith('/admin') ? nextParam : '/admin/conta';
  const db = await serverDb();

  let ok = false;
  if (tokenHash && type) ok = !(await db.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  else if (code) ok = !(await db.auth.exchangeCodeForSession(code)).error;

  const url = request.nextUrl.clone();
  url.search = '';
  if (ok) {
    url.pathname = next;
    // `code` só vem da recuperação de senha pedida no próprio site.
    if (type === 'recovery' || type === 'invite' || code) url.searchParams.set('definir-senha', '1');
  } else {
    url.pathname = '/admin/login';
    url.searchParams.set('erro', 'link');
  }
  return NextResponse.redirect(url);
}
