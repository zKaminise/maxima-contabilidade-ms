#!/usr/bin/env node
/**
 * Etapa 1 da migração — descoberta e download controlado do site legado.
 *
 * - Lê o sitemap index público (Rank Math) e todos os sub-sitemaps.
 * - Baixa o HTML público de cada URL para .migration-cache/pages/ (idempotente:
 *   páginas já baixadas são ignoradas, a menos que --force seja informado).
 * - Baixa as coleções públicas da API REST do WordPress (posts, pages, categories,
 *   media, alfabeto) para .migration-cache/rest/.
 * - Respeita robots.txt (não acessa /wp-admin/ nem /sites_afiliados/) e usa
 *   intervalo mínimo entre requisições (padrão 1000 ms).
 *
 * Uso: node scripts/migration/01-fetch-legacy.mjs [--force] [--delay=1000] [--only=glossario|post|page]
 */
import { mkdir, writeFile, access, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE = join(ROOT, '.migration-cache');
const ORIGIN = 'https://maximacontabilidadems.com.br';
const UA = 'Mozilla/5.0 (compatible; MaximaSiteMigration/1.0)';
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, '').split('=');
  return [k, v ?? true];
}));
const DELAY = Number(args.delay ?? 1000);
const FORCE = Boolean(args.force);
const DISALLOWED = ['/wp-admin/', '/sites_afiliados/'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const exists = (p) => access(p).then(() => true, () => false);
let last = 0;
async function politeFetch(url, attempt = 1) {
  const wait = last + DELAY - Date.now();
  if (wait > 0) await sleep(wait);
  last = Date.now();
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
    if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
    return { status: res.status, url: res.url, body: await res.text() };
  } catch (err) {
    if (attempt >= 3) return { status: 0, url, body: '', error: String(err) };
    await sleep(DELAY * 3 * attempt);
    return politeFetch(url, attempt + 1);
  }
}

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const lastmods = (xml) => {
  const out = {};
  for (const m of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]+)<\/lastmod>)?/g)) out[m[1].trim()] = m[2] ?? null;
  return out;
};
export const fileKey = (url) => {
  const path = new URL(url).pathname.replace(/^\/|\/$/g, '') || 'home';
  const safe = path.replace(/[^a-z0-9/_-]/gi, '_').replace(/\//g, '__');
  return safe.length > 150 ? safe.slice(0, 120) + '_' + createHash('sha1').update(url).digest('hex').slice(0, 10) : safe;
};

async function main() {
  await mkdir(join(CACHE, 'pages'), { recursive: true });
  await mkdir(join(CACHE, 'rest'), { recursive: true });
  await mkdir(join(CACHE, 'sitemaps'), { recursive: true });

  const index = await politeFetch(`${ORIGIN}/sitemap_index.xml`);
  if (!index.body) throw new Error('Não foi possível ler o sitemap index');
  const subs = locs(index.body);
  const manifest = [];
  for (const sub of subs) {
    const r = await politeFetch(sub);
    const name = sub.split('/').pop();
    await writeFile(join(CACHE, 'sitemaps', name), r.body);
    const lm = lastmods(r.body);
    const type = name.replace(/-?sitemap\d*\.xml$/, '');
    for (const loc of locs(r.body)) manifest.push({ url: loc, type, lastmod: lm[loc] ?? null });
  }
  await writeFile(join(CACHE, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`Descobertas ${manifest.length} URLs em ${subs.length} sitemaps`);

  for (const ep of ['posts?per_page=100', 'pages?per_page=100', 'categories?per_page=100', 'tags?per_page=100', 'alfabeto?per_page=100', 'media?per_page=100']) {
    const r = await politeFetch(`${ORIGIN}/wp-json/wp/v2/${ep}`);
    await writeFile(join(CACHE, 'rest', ep.split('?')[0] + '.json'), r.body);
  }

  const targets = manifest.filter((m) => m.url.startsWith(ORIGIN) && !m.url.endsWith('.kml') && !DISALLOWED.some((d) => new URL(m.url).pathname.startsWith(d)) && (!args.only || m.type === args.only));
  let done = 0, skipped = 0, failed = 0;
  const failures = [];
  for (const t of targets) {
    const file = join(CACHE, 'pages', fileKey(t.url) + '.html');
    if (!FORCE && (await exists(file))) { skipped++; continue; }
    const r = await politeFetch(t.url);
    if (r.status !== 200 || !r.body) { failed++; failures.push({ url: t.url, status: r.status, error: r.error }); continue; }
    await writeFile(file, r.body);
    done++;
    if (done % 50 === 0) console.log(`  ${done} baixadas (${skipped} já existentes, ${failed} falhas)…`);
  }
  await writeFile(join(CACHE, 'fetch-failures.json'), JSON.stringify(failures, null, 2));
  console.log(`Concluído: ${done} baixadas, ${skipped} já existentes, ${failed} falhas.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
