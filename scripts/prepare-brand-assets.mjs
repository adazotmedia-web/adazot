// Generates the web-ready brand files in /public/brand and /src/app from the
// original 2000×2000 logo exports in /brand-source.
//
//   npm run brand:assets
//
// Re-run it if the logo files in /brand-source are replaced.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const src = (name) => path.join(root, "brand-source", name);
const out = (...p) => path.join(root, ...p);

const CREAM = "#efebe2";
const OLIVE = "#443e20";

// The "A" mark, traced from the logo (viewBox 0 0 277 353).
export const MARK_PATH =
  "M224.5 0L277 0L277 330L125.5 245.5L57 353L0 353L109.5 181.5L229.5 249L229.5 81.5L185 149.5L143.5 127Z";

async function cropLogo(file, outName) {
  // Trim the transparent canvas down to the artwork, keeping a hair of padding.
  const trimmed = await sharp(src(file)).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const { width, height } = trimmed.info;
  const pad = Math.round(height * 0.04);
  const buf = await sharp(trimmed.data)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize({ width: 720 })
    .png({ compressionLevel: 9 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(out("public", "brand", outName), buf.data);
  return { width: buf.info.width, height: buf.info.height, sourceWidth: width, sourceHeight: height };
}

function markSvg({ size, fg, bg, radius = 0, scale = 0.62 }) {
  const markH = size * scale;
  const markW = (markH * 277) / 353;
  const x = (size - markW) / 2;
  const y = (size - markH) / 2;
  const k = markH / 353;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${bg ? `<rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>` : ""}
  <path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(5)})" d="${MARK_PATH}" fill="${fg}"/>
</svg>`;
}

await mkdir(out("public", "brand"), { recursive: true });

const color = await cropLogo("adazot-logo-color.png", "logo-color.png");
await cropLogo("adazot-logo-black.png", "logo-black.png");
await cropLogo("adazot-logo-white.png", "logo-white.png");
console.log("logos:", color);

// Favicon (SVG, used by modern browsers) + Apple touch icon.
await writeFile(out("src", "app", "icon.svg"), markSvg({ size: 64, fg: CREAM, bg: OLIVE, radius: 14 }));
await sharp(Buffer.from(markSvg({ size: 180, fg: CREAM, bg: OLIVE, radius: 0 })))
  .png()
  .toFile(out("src", "app", "apple-icon.png"));

// Default share image (used until one is uploaded in Admin → Business details).
const ogLogo = await sharp(out("public", "brand", "logo-color.png")).resize({ width: 640 }).toBuffer();
const ogMeta = await sharp(ogLogo).metadata();
const watermark = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="${CREAM}"/>
    <path transform="translate(840 120) scale(1.5)" d="${MARK_PATH}" fill="${OLIVE}" fill-opacity="0.06"/>
  </svg>`,
);
await sharp(watermark)
  .composite([{ input: ogLogo, left: Math.round((1200 - ogMeta.width) / 2), top: Math.round((630 - ogMeta.height) / 2) }])
  .png()
  .toFile(out("public", "brand", "share-default.png"));

console.log("Brand assets written to public/brand and src/app.");
