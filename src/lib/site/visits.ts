export const VISIT_KINDS = ['visita', 'pagina', 'whatsapp', 'telefone'] as const;
export type VisitKind = (typeof VISIT_KINDS)[number];

const BOT = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|facebookexternalhit|curl|wget|python/i;

export function isBot(userAgent: string | null) {
  return !userAgent || BOT.test(userAgent);
}

/** De onde veio a visita, em uma palavra. Nunca guarda o endereço completo. */
export function visitOrigin(referrer: string, ownHost: string): string {
  if (!referrer) return 'direto';
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return 'direto';
  }
  if (host === ownHost) return 'direto';
  const is = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  if (/(^|\.)google\.(com|[a-z]{2}|com?\.[a-z]{2})$/.test(host)) return 'google';
  if (is('instagram.com')) return 'instagram';
  if (is('facebook.com')) return 'facebook';
  if (is('bing.com')) return 'bing';
  if (is('whatsapp.com') || is('wa.me')) return 'whatsapp';
  if (is('chatgpt.com') || is('perplexity.ai') || is('claude.ai')) return 'ia';
  return 'outros';
}

/** Valida o que chega do navegador; devolve null se não for uma contagem válida. */
export function parseVisit(body: unknown): { kind: VisitKind; detail: string } | null {
  if (!body || typeof body !== 'object') return null;
  const { kind, detail } = body as Record<string, unknown>;
  if (typeof detail !== 'string' || detail.length > 200) return null;
  if (!VISIT_KINDS.includes(kind as VisitKind)) return null;
  const valid = kind === 'visita' ? /^[a-z]{1,20}$/ : /^\/[a-z0-9/_-]*$/;
  return valid.test(detail) ? { kind: kind as VisitKind, detail } : null;
}
