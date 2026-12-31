/* eslint-env node */
/**
 * App Store marketing screenshots for iPad 13-inch (2064x2752) from the iPad captures.
 *
 *   IPAD=1 scripts/release/capture-screenshots.sh        # real iPad Pro 13-inch captures -> ipad-raw/
 *   npm i --no-save sharp opentype.js && node scripts/brand/generate-ipad-screenshots.js
 *
 * Input : publish/assets/screenshots/ipad-raw/*.png (2064x2752) + captions in raw/captions.txt
 * Output: publish/assets/screenshots/ipad-13/  2064x2752 RGB PNG, no alpha (App Store Connect iPad 13")
 * Same look as the iPhone set (generate-screenshots.js): teal gradient, pennants, one headline,
 * the REAL app screen in a device-style frame. No claims, ratings, awards or user counts.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const opentype = require('opentype.js');

const ROOT = path.resolve(__dirname, '../..');
const SRC = path.join(ROOT, 'publish/assets/screenshots/ipad-raw');
const OUT = path.join(ROOT, 'publish/assets/screenshots/ipad-13');
const CAPS = path.join(ROOT, 'publish/assets/screenshots/raw/captions.txt');
const FONT = opentype.parse(fs.readFileSync(path.join(ROOT, 'ios/Dayfuna/Fonts/BricolageGrotesque-ExtraBold.ttf')).buffer.slice(0));
const W = 2064;
const H = 2752;
const PENNANTS = ['#ffc21a', '#d4146e', '#3db52e'];

function glyphs(text, x, y, size) {
  const scale = size / FONT.unitsPerEm;
  let cx = x;
  let prev = null;
  let d = '';
  for (const ch of text) {
    const g = FONT.charToGlyph(ch);
    if (prev) cx += FONT.getKerningValue(prev, g) * scale;
    d += g.getPath(cx, y, size).toPathData(2);
    cx += g.advanceWidth * scale;
    prev = g;
  }
  return d;
}
const width = (t, size) => FONT.getAdvanceWidth(t, size);
function wrap(text, size, max) {
  const lines = [];
  let line = '';
  for (const w of text.split(' ')) {
    const t = line ? `${line} ${w}` : w;
    if (width(t, size) > max && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  lines.push(line);
  return lines;
}

async function frame(rawFile, rawCaption, outFile) {
  const caption = rawCaption.replace(/৳/g, 'taka'); // the brand font has no taka sign; the app itself shows it
  const SW = 1500;
  const shot = await sharp(rawFile).resize({ width: SW }).toBuffer();
  const sh = (await sharp(shot).metadata()).height;
  const r = 64;
  const mask = Buffer.from(`<svg width="${SW}" height="${sh}"><rect width="${SW}" height="${sh}" rx="${r}" fill="#fff"/></svg>`);
  const rounded = await sharp(shot).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const bz = 26;
  const dw = SW + bz * 2;
  const dh = sh + bz * 2;
  const left = Math.round((W - dw) / 2);
  const top = 600;
  if (top + dh > H) throw new Error(`frame does not fit: ${top + dh} > ${H}`);
  const size = 150;
  const lines = wrap(caption, size, W - 260);
  const text = lines.map((l, i) => `<path fill="#ffffff" d="${glyphs(l, (W - width(l, size)) / 2, 330 + i * 170 - (lines.length - 1) * 85, size)}"/>`).join('');
  const w = W / 24;
  const bunting = Array.from({ length: 24 }, (_, i) => `<path d="M${i * w} 0h${w}L${i * w + w / 2} 90z" fill="${PENNANTS[i % 3]}"/>`).join('');
  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#1b8a7f"/><stop offset="1" stop-color="#084643"/></linearGradient>
  <filter id="s" x="-10%" y="-5%" width="120%" height="115%"><feDropShadow dx="0" dy="30" stdDeviation="40" flood-color="#021c1b" flood-opacity="0.45"/></filter></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>${bunting}${text}
  <rect x="${left}" y="${top}" width="${dw}" height="${dh}" rx="${r + bz}" fill="#0b0f10" filter="url(#s)"/>
  <rect x="${left + 3}" y="${top + 3}" width="${dw - 6}" height="${dh - 6}" rx="${r + bz - 3}" fill="none" stroke="#3a4547" stroke-width="3"/></svg>`;
  const buf = await sharp(Buffer.from(bg))
    .composite([{ input: rounded, left: left + bz, top: top + bz }])
    .flatten({ background: '#084643' })
    .removeAlpha()
    .toColourspace('srgb')
    .png({ compressionLevel: 9 }) // true-colour RGB (App Store Connect can reject palette PNGs)
    .toBuffer();
  fs.writeFileSync(outFile, buf);
}

(async () => {
  const caps = fs.readFileSync(CAPS, 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
  const rawNames = ['01-home', '02-search', '03-filters', '04-listing', '05-dates', '06-trip', '07-messages', '08-host-today', '09-host-request', '10-home-dark'];
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  for (let i = 0; i < caps.length; i++) {
    const [file, caption] = caps[i];
    const src = path.join(SRC, `${rawNames[i]}.png`);
    const m = await sharp(src).metadata();
    if (m.width !== W || m.height !== H) throw new Error(`${rawNames[i]}: expected ${W}x${H}, got ${m.width}x${m.height}`);
    await frame(src, caption, path.join(OUT, file));
    console.log('framed', file);
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
