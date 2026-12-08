import { describe, expect, it } from 'vitest';
import { destinationAfterLink, parseAuthHash } from '@/lib/auth/link';

describe('parseAuthHash', () => {
  it('lê os dados de acesso do link padrão de convite', () => {
    const result = parseAuthHash('#access_token=aaa&expires_in=3600&refresh_token=bbb&token_type=bearer&type=invite');
    expect(result).toEqual({ kind: 'session', accessToken: 'aaa', refreshToken: 'bbb', type: 'invite' });
  });

  it('reconhece o erro de link expirado', () => {
    expect(parseAuthHash('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid')).toEqual({ kind: 'error' });
  });

  it('ignora âncoras comuns da página', () => {
    expect(parseAuthHash('')).toBeNull();
    expect(parseAuthHash('#conteudo')).toBeNull();
    expect(parseAuthHash('#access_token=aaa')).toBeNull();
  });
});

describe('destinationAfterLink', () => {
  it('convite e recuperação levam à criação da senha', () => {
    expect(destinationAfterLink('invite')).toBe('/admin/conta?definir-senha=1');
    expect(destinationAfterLink('recovery')).toBe('/admin/conta?definir-senha=1');
  });

  it('outros tipos vão para o painel', () => {
    expect(destinationAfterLink('magiclink')).toBe('/admin');
    expect(destinationAfterLink(null)).toBe('/admin');
  });
});
