import { describe, expect, it } from 'vitest';
import { isSafeHref, isSafeImageSrc, isSameOriginPath } from '@/lib/content/sanitize';
import { serializeJsonLd } from '@/lib/site/json-ld';

// Caracteres montados pelo código para o teste não depender de escapes no arquivo.
const BACKSLASH = String.fromCharCode(92);
const TAB = String.fromCharCode(9);
const LINE_SEPARATOR = String.fromCharCode(0x2028);

describe('serializeJsonLd', () => {
  it('não deixa um título fechar a tag <script>', () => {
    const name = '</script><script>alert(1)</script>';
    const out = serializeJsonLd({ name });
    expect(out).not.toMatch(/[<>]/);
    expect(JSON.parse(out)).toEqual({ name });
  });

  it('escapa & e o separador de linha, sem mudar o valor lido', () => {
    const text = `Impostos & taxas${LINE_SEPARATOR}fim`;
    const out = serializeJsonLd({ text });
    expect(out).not.toContain('&');
    expect(out).not.toContain(LINE_SEPARATOR);
    expect(JSON.parse(out).text).toBe(text);
  });
});

describe('isSameOriginPath', () => {
  it('aceita caminhos do próprio site', () => {
    for (const p of ['/', '/blog', '/glossario?letra=a', '/blog/artigo#secao']) expect(isSameOriginPath(p)).toBe(true);
  });

  it('recusa o que o navegador leria como outro domínio', () => {
    for (const p of ['//evil.com', `/${BACKSLASH}evil.com`, `/${TAB}/evil.com`, 'https://evil.com', 'blog', '', null]) {
      expect(isSameOriginPath(p)).toBe(false);
    }
  });

  it('vale também para links e imagens do conteúdo', () => {
    expect(isSafeHref(`/${BACKSLASH}evil.com`)).toBe(false);
    expect(isSafeHref(`/${TAB}/evil.com`)).toBe(false);
    expect(isSafeImageSrc(`/${BACKSLASH}evil.com/a.png`)).toBe(false);
    expect(isSafeHref('/servicos')).toBe(true);
  });
});
