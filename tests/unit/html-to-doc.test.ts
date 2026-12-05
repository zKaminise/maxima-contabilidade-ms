import { describe, expect, it } from 'vitest';
import { htmlToDoc } from '../../scripts/migration/lib/html-to-doc';

describe('htmlToDoc (migração do conteúdo legado)', () => {
  it('converte títulos, parágrafos, listas e ênfases', () => {
    const doc = htmlToDoc('<h2>Prazos</h2><p>Entregue <strong>até maio</strong>.</p><ul><li>Item A</li><li>Item B</li></ul>');
    const types = doc.content.map((n) => n.type);
    expect(types).toEqual(['heading', 'paragraph', 'bulletList']);
    expect(JSON.stringify(doc)).toContain('"bold"');
  });
  it('remove scripts, iframes e formulários', () => {
    const json = JSON.stringify(htmlToDoc('<p>Texto</p><script>alert(1)</script><iframe src="x"></iframe><form><input></form>'));
    expect(json).toContain('Texto');
    expect(json).not.toContain('alert');
    expect(json).not.toContain('iframe');
  });
  it('reescreve links legados e descarta links perigosos', () => {
    const doc = htmlToDoc('<p><a href="https://site-antigo.com.br/post">post</a> <a href="javascript:x()">mau</a></p>', {
      rewriteHref: (h) => (h.startsWith('https://site-antigo.com.br/') ? '/blog/post' : h),
    });
    const json = JSON.stringify(doc);
    expect(json).toContain('/blog/post');
    expect(json).not.toContain('javascript:');
  });
  it('remove o H1 que repete o título', () => {
    const doc = htmlToDoc('<h1>O que é MEI?</h1><p>Microempreendedor individual.</p>', { dropTitleHeading: 'O que é MEI?' });
    expect(doc.content[0].type).toBe('paragraph');
  });
  it('preserva tabelas', () => {
    const doc = htmlToDoc('<table><tr><th>Faixa</th><th>Alíquota</th></tr><tr><td>1</td><td>4%</td></tr></table>');
    expect(doc.content[0].type).toBe('table');
  });
});
