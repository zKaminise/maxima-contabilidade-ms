import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Páginas com conteúdo importado. Os links são descobertos a partir das listagens,
 * para não depender de slugs fixos. Sem conteúdo no banco, os testes são ignorados.
 */

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function firstHref(page: Page, listing: string, prefix: string) {
  await page.goto(listing);
  const link = page.locator(`main a[href^="${prefix}"]`).first();
  // As listagens chegam por streaming: espera o primeiro item antes de concluir que não há conteúdo.
  const found = await link.waitFor({ timeout: 10_000 }).then(() => true, () => false);
  return found ? link.getAttribute('href') : null;
}

async function readJsonLd(page: Page) {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((b) => {
    const data = JSON.parse(b) as unknown;
    const items = Array.isArray(data) ? data : [data];
    return items.flatMap((i) => {
      const obj = i as { '@graph'?: unknown[] };
      return obj['@graph'] ?? [i];
    }) as { '@type'?: string }[];
  });
}

test('termo do glossário: um H1, canonical, JSON-LD DefinedTerm e axe sem violações', async ({ page }) => {
  const href = await firstHref(page, '/glossario?letra=a', '/glossario/');
  test.skip(!href, 'Banco sem termos publicados');
  const response = await page.goto(href!);
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${href}$`));
  const types = (await readJsonLd(page)).map((i) => i['@type']);
  expect(types).toContain('DefinedTerm');
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test('artigo do blog: um H1, canonical, JSON-LD BlogPosting e axe sem violações', async ({ page }) => {
  const href = await firstHref(page, '/blog', '/blog/');
  test.skip(!href, 'Banco sem artigos publicados');
  const response = await page.goto(href!);
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${href}$`));
  const types = (await readJsonLd(page)).map((i) => i['@type']);
  expect(types).toContain('BlogPosting');
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test('busca do glossário encontra termos', async ({ page }) => {
  test.skip(!(await firstHref(page, '/glossario?letra=a', '/glossario/')), 'Banco sem termos');
  await page.goto('/glossario?busca=imposto');
  await expect(page.locator('main a[href^="/glossario/"]').first()).toBeVisible();
});

test('sitemap lista artigos e termos publicados', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  const terms = xml.match(/<loc>[^<]*\/glossario\/[^<]+<\/loc>/g) ?? [];
  const posts = xml.match(/<loc>[^<]*\/blog\/[^<]+<\/loc>/g) ?? [];
  test.skip(terms.length === 0 && posts.length === 0, 'Banco sem conteúdo publicado');
  expect(terms.length).toBeGreaterThan(0);
  expect(posts.length).toBeGreaterThan(0);
});
