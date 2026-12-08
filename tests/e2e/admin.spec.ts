import { expect, test } from '@playwright/test';

/**
 * Fluxos do painel. Precisam de um usuário de teste com papel "editor" ou
 * "admin" em um projeto Supabase de testes (nunca o de produção):
 *   E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... npm run test:e2e
 */
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;

test('tela de login em português, sem link de cadastro', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByLabel(/e-mail/i)).toBeVisible();
  await expect(page.getByLabel(/senha/i)).toBeVisible();
  await expect(page.getByRole('link', { name: /cadastr|criar conta/i })).toHaveCount(0);
});

test('login inválido mostra mensagem genérica', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByLabel(/e-mail/i).fill('ninguem@exemplo.com');
  await page.getByLabel(/senha/i).fill('senha-errada-123');
  await page.getByRole('button', { name: /entrar/i }).click();
  // O anunciador de rotas do Next também tem role="alert"; por isso o id.
  await expect(page.locator('#login-erro')).toBeVisible();
  await expect(page.locator('#login-erro')).not.toHaveText(/e-mail válido/i);
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('link padrão de convite expirado leva ao login com aviso', async ({ page }) => {
  await page.goto('/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
  await expect(page).toHaveURL(/\/admin\/login\?erro=link$/);
  await expect(page.getByText(/link expirou/i)).toBeVisible();
});

test('link com dados de acesso inválidos não abre sessão e some da barra de endereço', async ({ page }) => {
  await page.goto('/auth/callback#access_token=invalido&refresh_token=invalido&type=invite');
  await expect(page).toHaveURL(/\/admin\/login\?erro=link$/);
  await page.goto('/admin/conta');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('destino pós-login (next) é enviado junto com o formulário', async ({ page }) => {
  await page.goto('/admin/login?next=/admin/blog');
  await expect(page.locator('input[type="hidden"][name="next"][form="login-form"]')).toHaveValue('/admin/blog');
});

test.describe('com usuário de teste', () => {
  test.skip(!email || !password, 'defina E2E_ADMIN_EMAIL e E2E_ADMIN_PASSWORD');

  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel(/e-mail/i).fill(email!);
    await page.getByLabel(/senha/i).fill(password!);
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page).toHaveURL(/\/admin$/);
  });

  test('cria um rascunho de artigo, salva e vê no histórico', async ({ page }) => {
    const title = `Teste E2E ${Date.now()}`;
    await page.goto('/admin/blog');
    await page.getByRole('button', { name: /novo artigo/i }).click();
    await page.getByLabel(/título do artigo/i).fill(title);
    await page.getByRole('button', { name: /criar e abrir/i }).click();
    await expect(page).toHaveURL(/\/admin\/blog\/[0-9a-f-]{36}$/);
    await page.getByLabel('Resumo').fill('Resumo de teste criado pelo Playwright.');
    await page.getByRole('button', { name: /^salvar$/i }).click();
    await expect(page.getByRole('status').filter({ hasText: /salvo/i })).toBeVisible();
    // Limpeza: arquiva o rascunho de teste.
    await page.getByRole('button', { name: /arquivar/i }).click();
  });
});
