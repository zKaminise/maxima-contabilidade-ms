import { describe, expect, it } from 'vitest';
import { isTemporaryHost } from '@/lib/site/indexing';

describe('isTemporaryHost', () => {
  it('bloqueia endereços temporários da Vercel', () => {
    expect(isTemporaryHost('https://maxima-contabilidade-ms.vercel.app')).toBe(true);
    expect(isTemporaryHost('https://maxima-git-main-equipe.vercel.app/')).toBe(true);
  });
  it('libera o domínio definitivo e o ambiente local', () => {
    expect(isTemporaryHost('https://maximacontabilidadems.com.br')).toBe(false);
    expect(isTemporaryHost('http://localhost:3000')).toBe(false);
    expect(isTemporaryHost(undefined)).toBe(false);
    expect(isTemporaryHost('não é url')).toBe(false);
  });
  it('não se deixa enganar por domínios parecidos', () => {
    expect(isTemporaryHost('https://vercel.app.exemplo.com')).toBe(false);
  });
});
