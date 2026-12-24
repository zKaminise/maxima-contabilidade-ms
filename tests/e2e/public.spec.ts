import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = [
  { path: '/', h1: /./ },
  { path: '/sobre', h1: /./ },
  { path: '/servicos', h1: /./ },
  { path: '/especialidades', h1: /./ },
  { path: '/especialidades/profissionais-da-saude', h1: /./ },
  { path: '/especialidades/contabilidade-rural', h1: /./ },
  { path: '/especialidades/terceiro-setor', h1: /./ },
  { path: '/especialidades/micro-e-pequenas-empresas', h1: /./ },
  { path: '/blog', h1: /blog/i },
  { path: '/glossario', h1: /gloss/i },
  { path: '/links-uteis', h1: /links/i },
  { path: '/perguntas-frequentes', h1: /perguntas/i },
  { path: '/contato', h1: /./ },
  { path: '/politica-de-privacidade', h1: /privacidade/i },
];

for (const { path, h1 } of PAGES) {
  test(`${path} carrega, tem um único H1 e passa no axe (WCAG 2.2 AA)`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(h1);
    await expect(page).toHaveTitle(/Máxima/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test('link "pular para o conteúdo" é o primeiro foco da página', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus');
  await expect(focused).toHaveAttribute('href', '#conteudo');
});

test('página inexistente mostra a 404 personalizada', async ({ page }) => {
  const response = await page.goto('/pagina-que-nao-existe');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
});

test('busca do glossário por GET funciona sem JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto('/glossario?busca=imposto');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toBeVisible();
  await context.close();
});

test('botões de WhatsApp abrem em nova aba com mensagem pronta', async ({ page }) => {
  await page.goto('/contato');
  const link = page.locator('a[href^="https://wa.me/"]').first();
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('href', /text=/);
});

test('menu móvel abre e fecha pelo teclado', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'apenas no celular');
  await page.goto('/');
  const toggle = page.getByRole('button', { name: /menu/i });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('não há rolagem horizontal na largura do celular', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'apenas no celular');
  for (const path of ['/', '/glossario', '/blog', '/contato']) {
    await page.goto(path);
    // Compara com a largura do aparelho: no celular, `innerWidth` cresce junto com o conteúdo que vaza.
    const overflow = (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize()!.width;
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('home tem os atalhos de WhatsApp (abrir empresa e trocar de contador) e o geral no cabeçalho', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('main section').first();
  // O botão geral fica só no cabeçalho do site (no celular, dentro do menu), não na abertura.
  await expect(hero.getByRole('link', { name: /^Chamar no WhatsApp/ })).toHaveCount(0);
  await expect(page.locator('header a[href^="https://wa.me/"]')).not.toHaveCount(0);
  await expect(hero.getByRole('link', { name: /3042-3017/ })).toHaveAttribute('href', /^tel:/);
  // Com um assunto do momento ligado no painel, o banner tem um botão só, com a mensagem do assunto.
  if (!/Contabilidade em Campo Grande/.test((await hero.locator('h1').textContent()) ?? '')) {
    await expect(hero.locator('a[href^="https://wa.me/"]')).toHaveCount(1);
    return;
  }
  const abrir = hero.getByRole('link', { name: /^Abrir minha empresa/ });
  const trocar = hero.getByRole('link', { name: /^Trocar de contador/ });
  for (const link of [abrir, trocar]) {
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\//);
    await expect(link).toHaveAttribute('target', '_blank');
  }
  // Os dois específicos chegam com a mensagem pronta das Configurações.
  await expect(abrir).toHaveAttribute('href', /text=/);
  await expect(trocar).toHaveAttribute('href', /text=/);
});

test('contador: a página avisa a visita, a página e o clique no WhatsApp, sem cookie', async ({ page, context }) => {
  const sent: { kind: string; detail: string }[] = [];
  await page.route('**/api/contar', async (route) => {
    sent.push(JSON.parse(route.request().postData() ?? '{}'));
    await route.fulfill({ status: 204 });
  });
  await context.route('https://wa.me/**', (route) => route.abort());
  await page.goto('/contato');
  await expect.poll(() => sent.map((s) => `${s.kind} ${s.detail}`)).toEqual(['visita direto', 'pagina /contato']);
  await page.locator('main a[href^="https://wa.me/"]').first().click();
  await expect.poll(() => sent.at(-1)).toEqual({ kind: 'whatsapp', detail: '/contato' });
  expect(await context.cookies()).toEqual([]);
});

test('contador recusa dados inválidos sem quebrar', async ({ request }) => {
  for (const data of ['', 'x', '{"kind":"pagina","detail":"/a?b=c"}']) {
    expect((await request.post('/api/contar', { data })).status()).toBe(204);
  }
});

test('botão flutuante do WhatsApp aparece em todas as páginas', async ({ page }) => {
  for (const path of ['/', '/servicos', '/glossario', '/contato']) {
    await page.goto(path);
    // Vem depois do rodapé no HTML; o mesmo nome aparece nos outros botões de WhatsApp.
    const flutuante = page.getByRole('link', { name: 'Chamar no WhatsApp (abre em nova aba)', exact: true }).last();
    await expect(flutuante, path).toBeVisible();
    await expect(flutuante, path).toHaveCSS('position', 'fixed');
    await expect(flutuante, path).toHaveAttribute('href', /^https:\/\/wa\.me\//);
  }
});

test('home diz o que o escritório faz e oferece atalhos para o WhatsApp', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Máxima Contabilidade');
  const shortcuts = page.locator('section[aria-labelledby="ajuda"] a[href^="https://wa.me/"]');
  await expect(shortcuts).toHaveCount(5);
  for (const link of await shortcuts.all()) {
    await expect(link).toHaveAttribute('target', '_blank');
    expect(decodeURIComponent((await link.getAttribute('href')) ?? '')).toContain('Vim do site');
  }
});

test('especialidades da home: a foto acompanha a rolagem e todo o texto fica visível', async ({ page, isMobile }) => {
  await page.goto('/');
  const steps = page.locator('section[aria-labelledby="especialidades"] li[data-index]');
  await expect(steps).toHaveCount(4);
  for (const step of await steps.all()) await expect(step.getByRole('link', { name: /^Ver especialidade/ })).toBeVisible();
  const photos = page.locator('.story-photo');
  if (isMobile) {
    await expect(photos.first()).toBeHidden();
    return;
  }
  // As quatro fotos já estão carregadas antes da troca, mesmo as que ainda não apareceram.
  await steps.first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect
    .poll(() => photos.locator('img').evaluateAll((imgs) => imgs.filter((img) => (img as HTMLImageElement).naturalWidth > 0).length))
    .toBe(4);
  for (const index of [3, 1]) {
    await steps.nth(index).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await expect(page.locator('.story-photo[data-shown="true"]')).toHaveCount(index + 1);
  }
});
