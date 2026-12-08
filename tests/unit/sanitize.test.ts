import { describe, expect, it } from 'vitest';
import { isSafeHref, isSafeImageSrc, sanitizeDoc } from '@/lib/content/sanitize';
import { toPlainJson } from '@/lib/content/types';

describe('isSafeHref', () => {
  it('aceita links internos, http(s), e-mail e telefone', () => {
    for (const h of ['/blog', '#secao', 'https://www.gov.br', 'http://exemplo.com', 'mailto:a@b.com', 'tel:+556730423017']) {
      expect(isSafeHref(h)).toBe(true);
    }
  });
  it('recusa protocolos perigosos e URLs relativas ao protocolo', () => {
    for (const h of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,<b>x</b>', 'vbscript:x', '//evil.com', '', null, 42]) {
      expect(isSafeHref(h)).toBe(false);
    }
  });
});

describe('isSafeImageSrc', () => {
  it('aceita apenas https e caminhos locais', () => {
    expect(isSafeImageSrc('/images/a.webp')).toBe(true);
    expect(isSafeImageSrc('https://x.supabase.co/storage/v1/object/public/media/a.webp')).toBe(true);
    expect(isSafeImageSrc('http://inseguro.com/a.png')).toBe(false);
    expect(isSafeImageSrc('data:image/png;base64,AAAA')).toBe(false);
  });
});

describe('sanitizeDoc', () => {
  it('devolve um documento vazio para entradas inválidas', () => {
    expect(sanitizeDoc(null)).toEqual({ type: 'doc', content: [] });
    expect(sanitizeDoc('<p>html</p>')).toEqual({ type: 'doc', content: [] });
  });

  it('remove nós desconhecidos e links perigosos, mantendo o texto', () => {
    const doc = sanitizeDoc({
      type: 'doc',
      content: [
        { type: 'script', content: [{ type: 'text', text: 'alert(1)' }] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'clique', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }],
        },
      ],
    });
    const json = JSON.stringify(doc);
    expect(json).not.toContain('script');
    expect(json).not.toContain('javascript:');
    expect(json).toContain('clique');
  });

  it('preserva títulos, listas e links seguros', () => {
    const input = {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Prazos' }] },
        {
          type: 'bulletList',
          content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Item', marks: [{ type: 'link', attrs: { href: 'https://www.gov.br/receitafederal' } }] }] }] }],
        },
      ],
    };
    const doc = sanitizeDoc(input);
    expect(doc.content[0]).toMatchObject({ type: 'heading', attrs: { level: 2 } });
    expect(JSON.stringify(doc)).toContain('https://www.gov.br/receitafederal');
  });

  it('remove imagens sem https e atributos desconhecidos', () => {
    const doc = sanitizeDoc({
      type: 'doc',
      content: [
        { type: 'image', attrs: { src: 'http://x.com/a.png', alt: 'a' } },
        { type: 'paragraph', attrs: { onclick: 'x()', style: 'color:red' }, content: [{ type: 'text', text: 'ok' }] },
      ],
    });
    const json = JSON.stringify(doc);
    expect(json).not.toContain('http://x.com');
    expect(json).not.toContain('onclick');
    expect(json).not.toContain('style');
  });

  it('guarda tamanho (%) e posição da imagem e não inventa largura quando ela falta', () => {
    const src = 'https://exemplo.supabase.co/storage/v1/object/public/media/a.webp';
    const doc = sanitizeDoc({
      type: 'doc',
      content: [
        { type: 'image', attrs: { src, alt: '', size: 50, width: null, height: null, align: 'left' } },
        { type: 'image', attrs: { src, size: 400, align: 'right' } },
        { type: 'image', attrs: { src, size: 'abc', width: 1200, height: 800, align: 'wide' } },
      ],
    });
    const [a, b, c] = doc.content.map((n) => n.attrs ?? {});
    expect(a).toMatchObject({ size: 50, width: null, height: null, align: 'left' });
    expect(b).toMatchObject({ size: 100, align: 'right' });
    expect(c).toMatchObject({ size: null, width: 1200, height: 800, align: null });
  });
});

describe('toPlainJson', () => {
  it('troca objetos sem protótipo (como os attrs do ProseMirror) por objetos simples', () => {
    const attrs = Object.assign(Object.create(null) as Record<string, unknown>, { level: 2 });
    const doc = { type: 'doc', content: [{ type: 'heading', attrs, content: [{ type: 'text', text: 'Título' }] }] };
    const plain = toPlainJson(doc);
    expect(Object.getPrototypeOf(plain.content[0].attrs)).toBe(Object.prototype);
    expect(plain).toEqual({ type: 'doc', content: [{ type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Título' }] }] });
  });
});
