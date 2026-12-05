/** Leitura segura de parâmetros de busca vindos da URL. */
export function stringParam(value: string | string[] | undefined, max = 80): string {
  const v = Array.isArray(value) ? value[0] : value;
  return (v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function pageParam(value: string | string[] | undefined, max = 500): number {
  const n = Number.parseInt(stringParam(value, 6), 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(n, max) : 1;
}

export function buildQuery(params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '' && !(k === 'pagina' && Number(v) === 1)) search.set(k, String(v));
  }
  const s = search.toString();
  return s ? `?${s}` : '';
}
