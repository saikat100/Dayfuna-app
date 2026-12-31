/* eslint-env node */
/**
 * Store graphics (not part of the app binary) -> store/assets/
 *
 *   npm i --no-save sharp opentype.js && node scripts/brand/generate-store-assets.js
 *
 *   play-icon-512.png                 Google Play hi-res icon: 512x512, 32-bit PNG, square (Play rounds it itself)
 *   feature-graphic-1024x500.png      Play feature graphic: brand teal, white "df" mark, wordmark + tagline, pennants
 *
 * and the iOS kit -> publish/assets/ (the canonical App Store Connect upload folder):
 *   app-icon-1024.png                 App Store icon: 1024x1024, RGB, no alpha (copied from the asset catalog)
 *   banner/feature-1024x500.png       1024x500 brand banner (same art as the Play feature graphic)
 *   banner/hero-1920x1080.png         wide hero for the web / social
 *   banner/og-1200x630.png            Open Graph image for link previews
 *   logo/                             mark (white and teal) and wordmark (white and teal), transparent PNG 512/1024 + SVG
 *
 * App Store Connect has no banner field: the banners are for your website, social and press. Screenshots are
 * made by scripts/brand/generate-screenshots.js.
 *
 * The mark is the traced vector assets/brand/df-mark.svg (see trace-mark.js).
 * Text is set in Bricolage Grotesque / Figtree from ios/Dayfuna/Fonts and
 * outlined with opentype.js, so no system font is needed.
 * The tagline is the one in STORE_LISTING.md section 4: no claims, no ratings.
 * Exits non-zero if an output violates a store rule (size, alpha).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const FONTS = path.join(ROOT, 'ios/Dayfuna/Fonts');

const sharp = require('sharp');
const opentype = require('opentype.js');

/**
 * Text outlined to SVG path data with the real brand fonts (no system font
 * needed). Glyph-by-glyph layout with the font's kern table: opentype.js cannot
 * run these fonts' GSUB tables, and plain Latin text needs no shaping.
 */
function textPath(file, text, x, y, size) {
  const font = opentype.parse(fs.readFileSync(path.join(FONTS, file)).buffer.slice(0));
  const scale = size / font.unitsPerEm;
  let cx = x;
  let prev = null;
  let d = '';
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    if (prev) cx += font.getKerningValue(prev, g) * scale;
    d += g.getPath(cx, y, size).toPathData(2);
    cx += g.advanceWidth * scale;
    prev = g;
  }
  return d;
}

const OUT = path.join(ROOT, 'store/assets');
const PUB = path.join(ROOT, 'publish/assets');
const MARK_SVG = path.join(ROOT, 'assets/brand/df-mark.svg');
const TAGLINE = 'Stays and trips across Bangladesh';
const TEAL_500 = '#1b8a7f';
const TEAL_800 = '#084643';
const PENNANTS = ['#ffc21a', '#d4146e', '#3db52e'];

const mark = color => fs.readFileSync(MARK_SVG, 'utf8').replace('fill="#000"', `fill="${color}"`);

function bunting(width, height, n) {
  const w = width / n;
  return Array.from({ length: n }, (_, i) => `<path d="M${i * w} 0h${w}L${i * w + w / 2} ${height}z" fill="${PENNANTS[i % 3]}"/>`).join('');
}

async function playIcon() {
  // Reuse the app icon composition but render 512 directly from the 1024 master for crispness.
  const src = path.join(ROOT, 'assets/store/ios-icon-1024.png');
  const buf = await sharp(src).resize(512, 512, { kernel: 'lanczos3' }).ensureAlpha().png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(path.join(OUT, 'play-icon-512.png'), buf);
}

async function featureGraphic() {
  const W = 1024;
  const H = 500;
  const mh = 260; // mark height
  const mw = Math.round((mh * 329) / 294);
  const markPng = await sharp(Buffer.from(mark('#ffffff')), { density: 72 * 4 }).resize({ height: mh }).png().toBuffer();
  const textX = 84 + mw + 56;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${TEAL_500}"/><stop offset="1" stop-color="${TEAL_800}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <g transform="translate(0 0)">${bunting(W, 44, 16)}</g>
  <path fill="#ffffff" d="${textPath('BricolageGrotesque-ExtraBold.ttf', 'Dayfuna', textX, 262, 118)}"/>
  <path fill="#f7f3e8" d="${textPath('Figtree-Medium.ttf', TAGLINE, textX + 4, 322, 36)}"/>
</svg>`;
  const buf = await sharp(Buffer.from(svg))
    .composite([{ input: markPng, left: 84, top: Math.round((H - mh) / 2) + 14 }])
    .flatten({ background: TEAL_800 })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
  fs.writeFileSync(path.join(OUT, 'feature-graphic-1024x500.png'), buf);
}

/** Brand banner at any size: teal gradient, pennants, white mark, wordmark and the tagline from STORE_LISTING.md. */
async function banner(file, W, H, { markH, title, tag }) {
  const mw = Math.round((markH * 329) / 294);
  const markPng = await sharp(Buffer.from(mark('#ffffff')), { density: 72 * 4 }).resize({ height: markH }).png().toBuffer();
  const gap = Math.round(markH * 0.22);
  const font = opentype.parse(fs.readFileSync(path.join(FONTS, 'BricolageGrotesque-ExtraBold.ttf')).buffer.slice(0));
  const tw = font.getAdvanceWidth('Dayfuna', title);
  const total = mw + gap + Math.max(tw, 0);
  const left = Math.round((W - total) / 2);
  const textX = left + mw + gap;
  const baseY = Math.round(H / 2 + title * 0.1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${TEAL_500}"/><stop offset="1" stop-color="${TEAL_800}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>${bunting(W, Math.round(H * 0.09), 16)}
  <path fill="#ffffff" d="${textPath('BricolageGrotesque-ExtraBold.ttf', 'Dayfuna', textX, baseY, title)}"/>
  <path fill="#f7f3e8" d="${textPath('Figtree-Medium.ttf', TAGLINE, textX + 4, baseY + Math.round(tag * 1.5), tag)}"/>
</svg>`;
  const buf = await sharp(Buffer.from(svg))
    .composite([{ input: markPng, left, top: Math.round((H - markH) / 2) + Math.round(H * 0.03) }])
    .flatten({ background: TEAL_800 })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
  fs.writeFileSync(file, buf);
}

async function publishKit() {
  const B = path.join(PUB, 'banner');
  const L = path.join(PUB, 'logo');
  fs.mkdirSync(B, { recursive: true });
  fs.mkdirSync(L, { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'assets/store/ios-icon-1024.png'), path.join(PUB, 'app-icon-1024.png'));
  await banner(path.join(B, 'feature-1024x500.png'), 1024, 500, { markH: 260, title: 118, tag: 36 });
  await banner(path.join(B, 'hero-1920x1080.png'), 1920, 1080, { markH: 380, title: 190, tag: 56 });
  await banner(path.join(B, 'og-1200x630.png'), 1200, 630, { markH: 250, title: 128, tag: 38 });
  // Logos: mark only and mark + wordmark, white and teal, transparent.
  for (const [name, col] of [['white', '#ffffff'], ['teal', TEAL_800]]) {
    fs.writeFileSync(path.join(L, `dayfuna-mark-${name}.svg`), mark(col));
    for (const size of [512, 1024]) {
      const buf = await sharp(Buffer.from(mark(col)), { density: 72 * 6 }).resize({ height: size }).png({ compressionLevel: 9 }).toBuffer();
      fs.writeFileSync(path.join(L, `dayfuna-mark-${name}-${size}.png`), buf);
    }
    const mh = 294;
    const mw = 329;
    const gap = 70;
    const size = 250;
    const font = opentype.parse(fs.readFileSync(path.join(FONTS, 'BricolageGrotesque-ExtraBold.ttf')).buffer.slice(0));
    const tw = Math.ceil(font.getAdvanceWidth('Dayfuna', size));
    const W = mw + gap + tw + 24;
    const wordSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${mh}" viewBox="0 0 ${W} ${mh}"><g>${mark(col).replace(/<\?xml[^>]*>/, '').replace(/<svg[^>]*>/, '<svg x="0" y="0" width="' + mw + '" height="' + mh + '" viewBox="0 0 329 294">')}</g><path fill="${col}" d="${textPath('BricolageGrotesque-ExtraBold.ttf', 'Dayfuna', mw + gap, Math.round(mh / 2 + size * 0.3), size)}"/></svg>`;
    fs.writeFileSync(path.join(L, `dayfuna-logo-${name}.svg`), wordSvg);
    for (const h of [512, 1024]) {
      const buf = await sharp(Buffer.from(wordSvg), { density: 72 * 6 }).resize({ height: h }).png({ compressionLevel: 9 }).toBuffer();
      fs.writeFileSync(path.join(L, `dayfuna-logo-${name}-h${h}.png`), buf);
    }
  }
  for (const [f, w, h] of [['app-icon-1024.png', 1024, 1024], ['banner/feature-1024x500.png', 1024, 500], ['banner/hero-1920x1080.png', 1920, 1080], ['banner/og-1200x630.png', 1200, 630]]) {
    const m = await sharp(path.join(PUB, f)).metadata();
    const ok = m.width === w && m.height === h && m.format === 'png' && !m.hasAlpha && m.space === 'srgb';
    console.log(`${ok ? 'ok  ' : 'FAIL'} publish/assets/${f} ${m.width}x${m.height} alpha=${m.hasAlpha} space=${m.space}`);
    if (!ok) process.exit(1);
  }
}

async function check() {
  const rules = [
    ['play-icon-512.png', 512, 512, true],
    ['feature-graphic-1024x500.png', 1024, 500, false],
  ];
  let bad = 0;
  for (const [f, w, h, alpha] of rules) {
    const m = await sharp(path.join(OUT, f)).metadata();
    const ok = m.width === w && m.height === h && m.format === 'png' && (alpha ? m.channels === 4 : !m.hasAlpha);
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${f} ${m.width}x${m.height} channels=${m.channels} alpha=${m.hasAlpha}`);
    if (!ok) bad++;
  }
  if (bad) process.exit(1);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await playIcon();
  await featureGraphic();
  await check();
  await publishKit();
})().catch(e => {
  console.error(e);
  process.exit(1);
});
