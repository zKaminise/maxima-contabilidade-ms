/**
 * O site só pode ser indexado no domínio definitivo. Num endereço temporário da Vercel
 * (`*.vercel.app`), a cópia competiria no Google com o site atual da cliente enquanto o
 * domínio não for apontado. Usado por `robots.ts` e pelos cabeçalhos em `next.config.ts`.
 */
export function isTemporaryHost(siteUrl: string | undefined): boolean {
  if (!siteUrl) return false;
  try {
    return new URL(siteUrl).hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
}
