/* eslint-env node */
/**
 * Post-processes raw simulator captures (arg 1 = directory with 01-home.png ...)
 * into publish/assets/screenshots/raw (1320x2868, optimised PNG, no alpha; the
 * iOS kit, composed into marketing frames by scripts/brand/generate-screenshots.js) and
 * store/screenshots/android-phone (1080x2160 = Play's 2:1 limit).
 *
 * The Android set is the SAME iPhone frames scaled to fit and padded with the
 * page colour: they show the iOS status bar. They are placeholders until the
 * app is captured on an Android emulator (Android was never run here).
 * Captions follow STORE_LISTING.md section 4 and are written to captions.txt;
 * they are not burned into the images (real screens only).
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '../..');
const SRC = process.argv[2];
const SHOTS = [
  ['01-home', 'Stays and trips across Bangladesh'],
  ['02-search', 'Search by city, dates and price'],
  ['03-filters', 'Filter to what you need'],
  ['04-listing', 'See the price before you ask'],
  ['05-dates', 'Pick dates, see the total in ৳'],
  ['06-trip', 'Follow every request'],
  ['07-messages', 'Message your host'],
  ['08-host-today', 'Run your listings from your phone'],
  ['09-host-request', 'Confirm or decline requests'],
  ['10-home-dark', 'Light and dark'],
];
const slug = t => t.toLowerCase().replace(/৳/g, 'taka').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

(async () => {
  const outIos = path.join(ROOT, 'publish/assets/screenshots/raw');
  const outAnd = path.join(ROOT, 'store/screenshots/android-phone');
  for (const d of [outIos, outAnd]) {
    fs.rmSync(d, { recursive: true, force: true });
    fs.mkdirSync(d, { recursive: true });
  }
  const lines = [];
  let bytes = 0;
  for (const [raw, caption] of SHOTS) {
    const src = path.join(SRC, `${raw}.png`);
    if (!fs.existsSync(src)) throw new Error(`missing capture ${raw}.png`);
    const m = await sharp(src).metadata();
    if (m.width !== 1320 || m.height !== 2868) throw new Error(`${raw}: expected 1320x2868, got ${m.width}x${m.height}`);
    const name = `${raw.slice(0, 2)}-${slug(caption)}`;
    const flat = sharp(src).flatten({ background: '#ffffff' }).removeAlpha();
    const ios = await flat.clone().png({ compressionLevel: 9, palette: true, quality: 98, effort: 8 }).toBuffer();
    fs.writeFileSync(path.join(outIos, `${name}.png`), ios);
    const fitted = await flat.clone().resize({ height: 2160 }).png().toBuffer();
    const and = await sharp({ create: { width: 1080, height: 2160, channels: 3, background: '#f7f3e8' } })
      .composite([{ input: fitted, gravity: 'centre' }])
      .png({ compressionLevel: 9, palette: true, quality: 98, effort: 8 })
      .toBuffer();
    fs.writeFileSync(path.join(outAnd, `${name}.png`), and);
    bytes += ios.length + and.length;
    lines.push(`${name}.png\t${caption}`);
  }
  const header = 'File\tCaption (STORE_LISTING.md section 4; not burned into the image)\n';
  fs.writeFileSync(path.join(outIos, 'captions.txt'), header + lines.join('\n') + '\n');
  fs.writeFileSync(path.join(outAnd, 'captions.txt'), header + lines.join('\n') + '\n');
  console.log(`wrote ${SHOTS.length * 2} images, ${(bytes / 1048576).toFixed(1)} MB`);
})().catch(e => {
  console.error(e.message);
  process.exit(1);
});
