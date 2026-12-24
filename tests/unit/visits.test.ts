import { describe, expect, it } from 'vitest';
import { isBot, parseVisit, visitOrigin } from '@/lib/site/visits';

describe('contador de acessos', () => {
  it('resume a origem sem guardar o endereço', () => {
    const own = 'maximacontabilidadems.com.br';
    expect(visitOrigin('', own)).toBe('direto');
    expect(visitOrigin('https://www.google.com.br/search?q=nome+de+alguem', own)).toBe('google');
    expect(visitOrigin('https://l.instagram.com/?u=x', own)).toBe('instagram');
    expect(visitOrigin('https://google.com.evil.example/', own)).toBe('outros');
    expect(visitOrigin('https://exemplo.com.br/', own)).toBe('outros');
    expect(visitOrigin(`https://${own}/blog`, own)).toBe('direto');
  });

  it('só aceita tipos e páginas válidos', () => {
    expect(parseVisit({ kind: 'pagina', detail: '/blog/imposto-de-renda' })).toEqual({ kind: 'pagina', detail: '/blog/imposto-de-renda' });
    expect(parseVisit({ kind: 'visita', detail: 'google' })).not.toBeNull();
    for (const bad of [null, {}, { kind: 'x', detail: '/' }, { kind: 'pagina', detail: '/a?email=b' }, { kind: 'visita', detail: '/blog' }, { kind: 'pagina', detail: `/${'a'.repeat(300)}` }]) {
      expect(parseVisit(bad)).toBeNull();
    }
  });

  it('ignora robôs', () => {
    expect(isBot('Mozilla/5.0 (compatible; Googlebot/2.1)')).toBe(true);
    expect(isBot(null)).toBe(true);
    expect(isBot('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140 Safari/537.36')).toBe(false);
  });
});
