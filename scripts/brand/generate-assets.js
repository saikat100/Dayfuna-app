/* eslint-env node */
/**
 * Generates every raster brand asset from the Dayfuna "df" mark.
 *
 *   npm i --no-save sharp && node scripts/brand/generate-assets.js
 *
 * Source art: src/assets/logo-mark.png (the "df" symbol, copied from
 * DayfunaFrontend/public/favicon.png) and src/assets/logo.png (wordmark).
 * Output (all committed, so the script only needs to run when the art changes):
 *   - iOS  AppIcon.appiconset (all idioms/sizes, 1024 marketing icon without alpha)
 *   - iOS  LaunchMark.imageset (light = gradient mark, dark = white mark) + LaunchBackground.colorset
 *   - Android adaptive icon (foreground + monochrome layers per density, anydpi-v26 XML) and legacy PNGs
 *   - src/assets/logo-light.png, logo-mark-light.png (white versions for dark mode)
 *   - assets/store/ios-icon-1024.png, play-icon-512.png
 * Silhouettes of the mark come from the traced vector assets/brand/df-mark.svg
 * (scripts/brand/trace-mark.js); store graphics: scripts/brand/generate-store-assets.js.
 * Icon composition: brand teal gradient, white silhouette of the mark, and a
 * marigold / magenta / parrot pennant strip (the rickshaw-art bunting).
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '../..');
const MARK = path.join(ROOT, 'src/assets/logo-mark.png');
const LOGO = path.join(ROOT, 'src/assets/logo.png');
const VECTOR_MARK = path.join(ROOT, 'assets/brand/df-mark.svg');
const TEAL_500 = '#1b8a7f';
const TEAL_600 = '#0f6f68';
const TEAL_800 = '#084643';
const PAPER = '#f7f3e8';
const DEEP = '#091a1b';
const PENNANTS = ['#ffc21a', '#d4146e', '#3db52e'];

const write = (rel, buf) => {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
};

/** Same shape as `src`, filled with one colour (alpha preserved). */
async function silhouette(src, color) {
  // The mark has a traced vector (scripts/brand/trace-mark.js): render that at
  // 4x so every downscale stays crisp. The wordmark (logo.png) stays raster.
  if (src === MARK && fs.existsSync(VECTOR_MARK)) {
    const svg = fs.readFileSync(VECTOR_MARK, 'utf8').replace('fill="#000"', `fill="${color}"`);
    return sharp(Buffer.from(svg), { density: 72 * 4 }).png().toBuffer();
  }
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
  return sharp(data, { raw: info }).png().toBuffer();
}

async function fitted(buf, box) {
  return sharp(buf).resize(box, box, { fit: 'inside' }).png().toBuffer();
}

function bunting(width, height) {
  const n = 5;
  const w = width / n;
  const tri = Array.from({ length: n }, (_, i) => `<path d="M${i * w} 0h${w}L${i * w + w / 2} ${height}z" fill="${PENNANTS[i % 3]}"/>`).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${tri}</svg>`);
}

function gradient(size) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${TEAL_500}"/><stop offset="1" stop-color="${TEAL_800}"/></linearGradient></defs><rect width="${size}" height="${size}" fill="url(#g)"/></svg>`,
  );
}

/** Full-bleed square icon. */
async function iconSquare(size) {
  const white = await silhouette(MARK, '#ffffff');
  const mark = await fitted(white, Math.round(size * 0.56));
  const mm = await sharp(mark).metadata();
  const stripW = Math.round(size * 0.3);
  const stripH = Math.round(stripW * 0.2);
  const gap = Math.round(size * 0.05);
  const totalH = mm.height + gap + stripH;
  const top = Math.round((size - totalH) / 2);
  return sharp(gradient(size))
    .composite([
      { input: mark, left: Math.round((size - mm.width) / 2), top },
      { input: bunting(stripW, stripH), left: Math.round((size - stripW) / 2), top: top + mm.height + gap },
    ])
    .flatten({ background: TEAL_600 })
    .removeAlpha()
    .png()
    .toBuffer();
}

/** Android adaptive layer: 108dp canvas, art inside the 66dp safe circle. */
async function adaptiveLayer(px, color, withBunting) {
  const art = await silhouette(MARK, color);
  const mark = await fitted(art, Math.round(px * 0.4));
  const mm = await sharp(mark).metadata();
  const layers = [];
  const stripW = Math.round(px * 0.2);
  const stripH = Math.round(stripW * 0.2);
  const gap = Math.round(px * 0.03);
  const totalH = mm.height + (withBunting ? gap + stripH : 0);
  const top = Math.round((px - totalH) / 2);
  layers.push({ input: mark, left: Math.round((px - mm.width) / 2), top });
  if (withBunting) layers.push({ input: bunting(stripW, stripH), left: Math.round((px - stripW) / 2), top: top + mm.height + gap });
  return sharp({ create: { width: px, height: px, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(layers)
    .png()
    .toBuffer();
}

async function ios() {
  const dir = 'ios/Dayfuna/Images.xcassets';
  const sizes = [
    ['iphone', 20, [2, 3]],
    ['iphone', 29, [2, 3]],
    ['iphone', 40, [2, 3]],
    ['iphone', 60, [2, 3]],
    ['ipad', 20, [1, 2]],
    ['ipad', 29, [1, 2]],
    ['ipad', 40, [1, 2]],
    ['ipad', 76, [1, 2]],
    ['ipad', 83.5, [2]],
  ];
  const images = [];
  const cache = new Map();
  for (const [idiom, pt, scales] of sizes) {
    for (const scale of scales) {
      const px = Math.round(pt * scale);
      const filename = `icon-${px}.png`;
      if (!cache.has(px)) {
        cache.set(px, true);
        write(`${dir}/AppIcon.appiconset/${filename}`, await iconSquare(px));
      }
      images.push({ idiom, scale: `${scale}x`, size: `${pt}x${pt}`, filename });
    }
  }
  images.push({ idiom: 'ios-marketing', scale: '1x', size: '1024x1024', filename: 'icon-1024.png' });
  write(`${dir}/AppIcon.appiconset/icon-1024.png`, await iconSquare(1024));
  write(`${dir}/AppIcon.appiconset/Contents.json`, JSON.stringify({ images, info: { author: 'xcode', version: 1 } }, null, 2) + '\n');

  // Launch screen: centred mark on a branded background, light and dark.
  const lightMark = fs.readFileSync(MARK);
  const darkMark = await silhouette(MARK, '#ffffff');
  const set = 'LaunchMark.imageset';
  const entries = [];
  for (const scale of [1, 2, 3]) {
    const h = 96 * scale;
    write(`${dir}/${set}/mark-${scale}x.png`, await sharp(lightMark).resize({ height: h }).png().toBuffer());
    write(`${dir}/${set}/mark-dark-${scale}x.png`, await sharp(darkMark).resize({ height: h }).png().toBuffer());
    entries.push({ idiom: 'universal', filename: `mark-${scale}x.png`, scale: `${scale}x` });
  }
  for (const scale of [1, 2, 3]) {
    entries.push({
      appearances: [{ appearance: 'luminosity', value: 'dark' }],
      idiom: 'universal',
      filename: `mark-dark-${scale}x.png`,
      scale: `${scale}x`,
    });
  }
  write(`${dir}/${set}/Contents.json`, JSON.stringify({ images: entries, info: { author: 'xcode', version: 1 } }, null, 2) + '\n');

  const rgb = hex => ({ alpha: '1.000', blue: `0x${hex.slice(5, 7)}`, green: `0x${hex.slice(3, 5)}`, red: `0x${hex.slice(1, 3)}` });
  write(
    `${dir}/LaunchBackground.colorset/Contents.json`,
    JSON.stringify(
      {
        colors: [
          { color: { 'color-space': 'srgb', components: rgb(PAPER) }, idiom: 'universal' },
          {
            appearances: [{ appearance: 'luminosity', value: 'dark' }],
            color: { 'color-space': 'srgb', components: rgb(DEEP) },
            idiom: 'universal',
          },
        ],
        info: { author: 'xcode', version: 1 },
      },
      null,
      2,
    ) + '\n',
  );
}

async function android() {
  const res = 'android/app/src/main/res';
  const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [name, scale] of Object.entries(densities)) {
    const layer = Math.round(108 * scale);
    const legacy = Math.round(48 * scale);
    write(`${res}/mipmap-${name}/ic_launcher_foreground.png`, await adaptiveLayer(layer, '#ffffff', true));
    write(`${res}/mipmap-${name}/ic_launcher_monochrome.png`, await adaptiveLayer(layer, '#000000', false));
    const square = await iconSquare(legacy);
    write(`${res}/mipmap-${name}/ic_launcher.png`, square);
    const round = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${legacy}" height="${legacy}"><circle cx="${legacy / 2}" cy="${legacy / 2}" r="${legacy / 2}"/></svg>`);
    write(`${res}/mipmap-${name}/ic_launcher_round.png`, await sharp(square).composite([{ input: round, blend: 'dest-in' }]).png().toBuffer());
  }
  const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />
</adaptive-icon>
`;
  write(`${res}/mipmap-anydpi-v26/ic_launcher.xml`, adaptive);
  write(`${res}/mipmap-anydpi-v26/ic_launcher_round.xml`, adaptive);
  write(
    `${res}/values/colors.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${TEAL_600}</color>
    <color name="splash_background">${PAPER}</color>
</resources>
`,
  );
  write(
    `${res}/values-night/colors.xml`,
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="splash_background">${DEEP}</color>
</resources>
`,
  );
}

async function js() {
  const full = await silhouette(LOGO, '#ffffff');
  write('src/assets/logo-light.png', full);
  write('src/assets/logo-mark-light.png', await silhouette(MARK, '#ffffff'));
  write('assets/store/ios-icon-1024.png', await iconSquare(1024));
  write('assets/store/play-icon-512.png', await iconSquare(512));
}

(async () => {
  await ios();
  await android();
  await js();
  console.log('Brand assets generated.');
})();
