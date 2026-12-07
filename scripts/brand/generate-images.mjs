/**
 * Gera os ícones do navegador e a imagem de compartilhamento a partir dos arquivos
 * oficiais da marca em public/images/marca. Rode depois de trocar o logotipo:
 *
 *   node scripts/brand/generate-images.mjs
 *
 * Saídas:
 *   src/app/favicon.ico          16, 32 e 48 px (aba do navegador)
 *   src/app/icon.png             512 px
 *   src/app/apple-icon.png       180 px (tela inicial do iPhone)
 *   public/icons/icon-192.png    manifesto (Android)
 *   public/icons/icon-512.png    manifesto (Android)
 *   public/icons/maskable-512.png manifesto, com margem de segurança para recorte
 *   public/images/og/maxima-og.jpg 1200x630 (WhatsApp, Facebook, LinkedIn, Google)
 *
 * O símbolo fica sobre um quadrado marinho, com a metade marinho em branco e a metade
 * dourada em dourado claro: assim ele aparece tanto em abas claras quanto escuras.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const brand = (f) => join(root, 'public', 'images', 'marca', f);

const INK = { r: 27, g: 47, b: 78 }; // --ink #1B2F4E
const GOLD_BRIGHT = [228, 189, 84]; // --gold-bright #E4BD54

/** Símbolo recortado, com o marinho trocado por branco e o dourado clareado. */
async function symbolOnDark() {
  const { data, info } = await sharp(brand('simbolo.png')).trim().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const [r, , b] = [data[i], data[i + 1], data[i + 2]];
    const [nr, ng, nb] = b > r ? [255, 255, 255] : GOLD_BRIGHT;
    data[i] = nr;
    data[i + 1] = ng;
    data[i + 2] = nb;
  }
  return sharp(data, { raw: info }).png().toBuffer();
}

/**
 * Versão cheia do símbolo para 16 px: os três fios de cada lado viram um traço só,
 * senão viram um borrão cinza na aba. Cada metade é engrossada separadamente.
 */
async function symbolBold() {
  const { data, info } = await sharp(brand('simbolo.png')).trim().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const masks = [Buffer.alloc(width * height), Buffer.alloc(width * height)]; // [marinho, dourado]
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    if (data[i + 3] < 40) continue;
    masks[data[i + 2] > data[i] ? 0 : 1][p] = 255;
  }
  const sigma = Math.max(2, width / 70);
  const thick = await Promise.all(
    masks.map((m) =>
      sharp(m, { raw: { width, height, channels: 1 } }).blur(sigma).threshold(70).extractChannel(0).raw().toBuffer(),
    ),
  );
  const out = Buffer.alloc(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    const color = thick[1][p] ? GOLD_BRIGHT : thick[0][p] ? [255, 255, 255] : null;
    if (!color) continue;
    out[p * 4] = color[0];
    out[p * 4 + 1] = color[1];
    out[p * 4 + 2] = color[2];
    out[p * 4 + 3] = 255;
  }
  return sharp(out, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

/** Quadrado marinho com o símbolo centralizado. `pad` é a margem em fração do lado. */
async function tile(size, { pad = 0.12, radius = 0.22, bold = false } = {}) {
  const symbol = bold ? await symbolBold() : await symbolOnDark();
  const inner = Math.round(size * (1 - pad * 2));
  const resized = await sharp(symbol).resize({ width: inner, height: inner, fit: 'inside' }).toBuffer();
  const meta = await sharp(resized).metadata();
  const r = Math.round(size * radius);
  const bg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}" fill="rgb(${INK.r},${INK.g},${INK.b})"/></svg>`,
  );
  return sharp(bg)
    .composite([{ input: resized, left: Math.round((size - meta.width) / 2), top: Math.round((size - meta.height) / 2) }])
    .png()
    .toBuffer();
}

/** Arquivo .ico com imagens PNG dentro (aceito por todos os navegadores atuais). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, buf } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(buf.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += buf.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.buf)]);
}

async function write(rel, buf) {
  const file = join(root, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, buf);
  console.log('ok', rel, `${(buf.length / 1024).toFixed(1)} KB`);
}

const escapeXml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function ogImage() {
  const W = 1200;
  const H = 630;
  const photoW = 520;
  const photo = await sharp(join(root, 'public', 'images', 'equipe', 'equipe-escritorio.webp'))
    .resize({ width: photoW, height: H, fit: 'cover', position: 'attention' })
    .toBuffer();
  const logo = await sharp(brand('logo-horizontal-branco.png')).resize({ height: 58 }).toBuffer();
  const title = ['Escritório de', 'contabilidade em', 'Campo Grande – MS'];
  const sub = ['Abertura de empresa, impostos, folha de', 'pagamento e Imposto de Renda. Desde 2013.'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="rgb(${INK.r},${INK.g},${INK.b})"/>
    ${title.map((l, i) => `<text x="64" y="${232 + i * 70}" font-family="Georgia, 'Times New Roman', serif" font-size="60" fill="#ffffff">${escapeXml(l)}</text>`).join('')}
    <rect x="64" y="${232 + 2 * 70 + 34}" width="120" height="3" fill="#B8964A"/>
    <rect x="64" y="${232 + 2 * 70 + 41}" width="120" height="3" fill="#B8964A"/>
    ${sub.map((l, i) => `<text x="64" y="${232 + 2 * 70 + 100 + i * 36}" font-family="'Segoe UI', Arial, sans-serif" font-size="26" fill="#C9D2DF">${escapeXml(l)}</text>`).join('')}
  </svg>`;
  return sharp(Buffer.from(svg))
    .composite([
      { input: logo, left: 64, top: 64 },
      { input: photo, left: W - photoW, top: 0 },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}

const sizes = [16, 32, 48];
const icoPngs = [];
for (const size of sizes) icoPngs.push({ size, buf: await tile(size, { pad: size <= 16 ? 0.04 : 0.1, radius: 0.2, bold: size <= 16 }) });
await write('src/app/favicon.ico', ico(icoPngs));
await write('src/app/icon.png', await tile(512));
// iOS aplica o próprio arredondamento: fundo cheio, sem cantos transparentes.
await write('src/app/apple-icon.png', await tile(180, { pad: 0.16, radius: 0 }));
await write('public/icons/icon-192.png', await tile(192));
await write('public/icons/icon-512.png', await tile(512));
await write('public/icons/maskable-512.png', await tile(512, { pad: 0.22, radius: 0 }));
await write('public/images/og/maxima-og.jpg', await ogImage());
