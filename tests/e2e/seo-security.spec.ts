import { expect, test } from '@playwright/test';

test('robots.txt bloqueia o painel', async ({ request }) => {
  const res = await request.get('/robots.txt');
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).toMatch(/Disallow: \/admin/);
});

test('sitemap.xml lista as páginas principais', async ({ request }) => {
  const res = await request.get('/sitemap.xml');
  expect(res.status()).toBe(200);
  const body = await res.text();
  for (const path of ['/sobre', '/glossario', '/blog', '/contato']) expect(body).toContain(path);
  expect(body).not.toContain('/admin');
});

test('cabeçalhos de segurança estão presentes', async ({ request }) => {
  const res = await request.get('/');
  const h = res.headers();
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['x-frame-options']).toBe('DENY');
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(h['x-powered-by']).toBeUndefined();
});

test('painel exige login e não é indexado', async ({ request }) => {
  const res = await request.get('/admin/blog', { maxRedirects: 0 });
  expect([302, 303, 307]).toContain(res.status());
  expect(res.headers()['location']).toContain('/admin/login');
  const login = await request.get('/admin/login');
  expect(login.headers()['x-robots-tag']).toContain('noindex');
});

test('sugestões do blog exigem login e o robô não atende chamada de fora', async ({ request }) => {
  const page = await request.get('/admin/sugestoes', { maxRedirects: 0 });
  expect([302, 303, 307]).toContain(page.status());
  expect(page.headers()['location']).toContain('/admin/login');
  for (const method of ['GET', 'POST']) {
    const res = await request.fetch('/api/robo-do-blog', { method, data: method === 'POST' ? {} : undefined });
    expect(res.status(), method).toBeGreaterThanOrEqual(400);
  }
});

test('não existe página de cadastro público', async ({ request }) => {
  for (const path of ['/admin/cadastro', '/signup', '/admin/signup', '/register']) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect([307, 404], path).toContain(res.status());
  }
});

test('redirecionamentos permanentes das URLs antigas', async ({ request }) => {
  const cases: [string, RegExp][] = [
    ['/home', /\/$/],
    ['/bio', /\/sobre$/],
    ['/pagina-de-glossario', /\/glossario$/],
    ['/alfabeto/a', /\/glossario\?letra=a$/],
    ['/crcs-estaduais', /\/links-uteis#conselhos$/],
    ['/reforma-tributaria-voce-esta-preparado-saiba-como-se-adequar', /\/blog\/reforma-tributaria-voce-esta-preparado-saiba-como-se-adequar$/],
  ];
  for (const [from, to] of cases) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(res.headers()['location'], from).toMatch(to);
  }
});

test('página inicial tem JSON-LD da organização', async ({ page }) => {
  await page.goto('/');
  const json = await page.locator('script[type="application/ld+json"]').allTextContents();
  const parsed = json.map((j) => JSON.parse(j));
  expect(parsed.some((d) => d['@type'] === 'AccountingService')).toBe(true);
});

test('JSON-LD traz serviços, área atendida e a busca do site', async ({ page }) => {
  await page.goto('/');
  const parsed = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j));
  const org = parsed.find((d) => d['@type'] === 'AccountingService');
  expect(org.description).toMatch(/Campo Grande/);
  expect(org.hasOfferCatalog.itemListElement.length).toBeGreaterThan(3);
  expect(org.areaServed.map((a: { name: string }) => a.name)).toContain('Brasil');
  const site = parsed.find((d) => d['@type'] === 'WebSite');
  expect(site.potentialAction.target.urlTemplate).toContain('/glossario?busca=');
});

test('/llms.txt resume a empresa em Markdown para assistentes de IA', async ({ request }) => {
  const res = await request.get('/llms.txt');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('text/markdown');
  const body = await res.text();
  expect(body).toMatch(/^# Máxima Contabilidade MS/);
  expect(body).toContain('CNPJ');
  expect(body).toContain('## Serviços');
});

test('ícones, manifesto e imagem de compartilhamento existem', async ({ request, page }) => {
  for (const path of ['/favicon.ico', '/manifest.webmanifest', '/icons/icon-192.png', '/images/og/maxima-og.jpg']) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /maxima-og\.jpg$/);
});
