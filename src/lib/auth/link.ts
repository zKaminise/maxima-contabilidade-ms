/**
 * Link padrão de convite e de recuperação do Supabase.
 *
 * Sem SMTP próprio, os modelos de e-mail do Supabase não podem ser editados e o link
 * do convite volta para a página inicial com os dados de acesso depois do "#"
 * (fluxo implícito). O navegador não envia o "#" ao servidor, então a leitura é feita
 * no navegador, em /auth/callback.
 */
export type AuthHashResult =
  | { kind: 'session'; accessToken: string; refreshToken: string; type: string | null }
  | { kind: 'error' }
  | null;

export function parseAuthHash(hash: string): AuthHashResult {
  const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  if (params.get('error_code') || params.get('error_description')) return { kind: 'error' };
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) return null;
  return { kind: 'session', accessToken, refreshToken, type: params.get('type') };
}

/** Destino depois de entrar pelo link: convite e recuperação pedem a criação da senha. */
export function destinationAfterLink(type: string | null): string {
  return type === 'invite' || type === 'recovery' ? '/admin/conta?definir-senha=1' : '/admin';
}

export const LINK_ERROR_PATH = '/admin/login?erro=link';
