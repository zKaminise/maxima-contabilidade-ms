/**
 * Otimiza as fotos reais da equipe (baixadas do site anterior para
 * .migration-cache/media/site) e grava em public/images/equipe em WebP.
 *   node scripts/assets/build-team-photos.cjs
 */
const sharp = require('sharp');
const SRC = '.migration-cache/media/';
const OUT = 'public/images/equipe/';
const photos = [
  ['site/Marilde-Contadora.jpg', 'marilde', { width: 800, height: 1000, position: 'attention' }],
  ['site/Yasmim-Departamento-Fiscal.jpeg', 'yasmin', { width: 800, height: 1000 }],
  ['site/Rafaela-Contabil.jpeg', 'rafaela', { width: 800, height: 1000 }],
  ['site/Andreia-Departamento-Pessoal.jpeg', 'andreia', { width: 800, height: 1000 }],
  ['site/Joao-Paulo-Departamento-Fiscal-Contabil.jpeg', 'joao-paulo', { width: 800, height: 1000 }],
  ['site/WhatsApp-Image-2025-03-24-at-10.49.19-1.jpeg', 'equipe-escritorio', { width: 1100, height: 1375 }],
  ['site/WhatsApp-Image-2025-03-24-at-10.49.18-1.jpeg', 'equipe-recepcao', { width: 1100, height: 1375 }],
  ['hero-76.png', 'equipe-logo', { width: 1600, height: 900 }],
];
(async () => {
  for (const [file, name, opts] of photos) {
    const info = await sharp(SRC + file)
      .rotate()
      .resize({ width: opts.width, height: opts.height, fit: 'cover', position: opts.position ?? 'centre' })
      .webp({ quality: 78 })
      .toFile(`${OUT}${name}.webp`);
    console.log(name, info.width, info.height, Math.round(info.size / 1024) + 'KB');
  }
})();
