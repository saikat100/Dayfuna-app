/* eslint-env node */
/**
 * Re-draws the "df" mark as a vector from the 329px raster source.
 *
 *   npm i --no-save sharp potrace && node scripts/brand/trace-mark.js
 *
 * The source (src/assets/logo-mark.png) is a soft 329x294 raster with a
 * gradient fill. Only its SHAPE (alpha channel) is traced: the alpha is
 * upscaled 8x, smoothed and thresholded, then potrace turns it into Bezier
 * paths. The output, assets/brand/df-mark.svg, is a single-colour silhouette
 * that is crisp at any size. The two-tone teal/green/blue gradient of the
 * original is NOT reproduced (it cannot be recovered faithfully from 329px),
 * so the vector is used wherever the mark is white or one flat colour (app
 * icons, feature graphic). The committed SVG means only people who change
 * the art need potrace.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const potrace = require('potrace');

const ROOT = path.resolve(__dirname, '../..');
const SRC = path.join(ROOT, 'src/assets/logo-mark.png');
const OUT = path.join(ROOT, 'assets/brand/df-mark.svg');
const SCALE = 8;

(async () => {
  const meta = await sharp(SRC).metadata();
  const alpha = await sharp(SRC)
    .ensureAlpha()
    .extractChannel(3)
    .resize(meta.width * SCALE, meta.height * SCALE, { kernel: 'lanczos3' })
    .blur(SCALE * 0.6)
    .threshold(128)
    .negate() // potrace traces dark pixels
    .png()
    .toBuffer();
  const svg = await new Promise((resolve, reject) =>
    potrace.trace(alpha, { turdSize: 200, optTolerance: 0.4, alphaMax: 1.1, color: '#000000', background: 'transparent' }, (e, s) => (e ? reject(e) : resolve(s))),
  );
  const d = [...svg.matchAll(/ d="([^"]+)"/g)].map(m => m[1]).join(' ');
  const w = meta.width * SCALE;
  const h = meta.height * SCALE;
  // Normalise to the original pixel grid (viewBox 329x294) with 2 decimals.
  const scaled = d.replace(/-?\d+(\.\d+)?/g, n => (+n / SCALE).toFixed(2).replace(/\.?0+$/, ''));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${meta.width} ${meta.height}" width="${meta.width}" height="${meta.height}"><path fill="#000" fill-rule="evenodd" d="${scaled}"/></svg>\n`,
  );
  console.log(`Wrote ${path.relative(ROOT, OUT)} (${(scaled.length / 1024).toFixed(1)} KB path, traced from ${w}x${h})`);
})();
