/* eslint-env node */
/**
 * App Store marketing screenshots (iPhone 6.9", 1320x2868) from the plain captures.
 *
 *   npm i --no-save sharp opentype.js && node scripts/brand/generate-screenshots.js
 *
 * Input : publish/assets/screenshots/raw/*.png + captions.txt (scripts/release/capture-screenshots.sh)
 * Output: publish/assets/screenshots/iphone-6.9/  1320x2868 (accepted by App Store Connect: 1320x2868)
 *         with SIZE63=1 also iphone-6.3/ 1206x2622 (same frames scaled; not kept in the repo,
 *         generate it only if the console asks for that size)
 *
 * Layout: brand teal gradient with pennants, one headline (the caption from
 * STORE_LISTING.md section 4, set in Bricolage Grotesque), the REAL app screen
 * inside a plain device-style frame. No claims, ratings, awards or user counts.
 * Output is RGB PNG, no alpha.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const opentype = require('opentype.js');

const ROOT = path.resolve(__dirname, '../..');
const RAW = path.join(ROOT, 'publish/assets/screenshots/raw');
const OUT = path.join(ROOT, 'publish/assets/screenshots/iphone-6.9');
const OUT63 = path.join(ROOT, 'publish/assets/screenshots/iphone-6.3');
const FONT = opentype.parse(fs.readFileSync(path.join(ROOT, 'ios/Dayfuna/Fonts/BricolageGrotesque-ExtraBold.ttf')).buffer.slice(0));
const W = 1320;
const H = 2868;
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
  // The brand font has no taka sign: spell it out in the headline (the app itself shows ৳).
  const caption = rawCaption.replace(/৳/g, 'taka');
  const SW = 964;
  const shot = await sharp(rawFile).resize({ width: SW }).toBuffer();
  const sh = (await sharp(shot).metadata()).height;
  const r = 120;
  const mask = Buffer.from(`<svg width="${SW}" height="${sh}"><rect width="${SW}" height="${sh}" rx="${r}" fill="#fff"/></svg>`);
  const rounded = await sharp(shot).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const bz = 18;
  const dw = SW + bz * 2;
  const dh = sh + bz * 2;
  const left = Math.round((W - dw) / 2);
  const top = 700;
  const size = 96;
  const lines = wrap(caption, size, W - 180);
  const text = lines.map((l, i) => `<path fill="#ffffff" d="${glyphs(l, (W - width(l, size)) / 2, 330 + i * 112 - (lines.length - 1) * 56, size)}"/>`).join('');
  const w = W / 16;
  const bunting = Array.from({ length: 16 }, (_, i) => `<path d="M${i * w} 0h${w}L${i * w + w / 2} 70z" fill="${PENNANTS[i % 3]}"/>`).join('');
  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#1b8a7f"/><stop offset="1" stop-color="#084643"/></linearGradient>
  <filter id="s" x="-10%" y="-5%" width="120%" height="115%"><feDropShadow dx="0" dy="30" stdDeviation="40" flood-color="#021c1b" flood-opacity="0.45"/></filter></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>${bunting}${text}
  <rect x="${left}" y="${top}" width="${dw}" height="${dh}" rx="${r + bz}" fill="#0b0f10" filter="url(#s)"/>
  <rect x="${left + 3}" y="${top + 3}" width="${dw - 6}" height="${dh - 6}" rx="${r + bz - 3}" fill="none" stroke="#3a4547" stroke-width="3"/></svg>`;
  // The frame runs off the bottom edge: crop the screenshot to the canvas.
  const visible = H - top - bz;
  const cropped = await sharp(rounded).extract({ left: 0, top: 0, width: SW, height: Math.min(sh, visible) }).toBuffer();
  const buf = await sharp(Buffer.from(bg))
    .composite([{ input: cropped, left: left + bz, top: top + bz }])
    .flatten({ background: '#084643' })
    .removeAlpha()
    .png({ compressionLevel: 9, palette: true, quality: 95, effort: 8 })
    .toBuffer();
  fs.writeFileSync(outFile, buf);
  if (!process.env.SIZE63) return;
  const small = await sharp(buf).resize(1206, 2622, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(path.join(OUT63, path.basename(outFile)), small);
}

(async () => {
  const caps = fs.readFileSync(path.join(RAW, 'captions.txt'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
  for (const d of process.env.SIZE63 ? [OUT, OUT63] : [OUT]) {
    fs.rmSync(d, { recursive: true, force: true });
    fs.mkdirSync(d, { recursive: true });
  }
  for (const [file, caption] of caps) {
    await frame(path.join(RAW, file), caption, path.join(OUT, file));
    console.log('framed', file);
  }
})().catch(e => {
  console.error(e);
  process.exit(1);
});
