// Generates the raster icons of the app from the NEXO mark:
//
//   node scripts/gen-icons.mjs
//
// Writes:
//   src/app/favicon.ico                (16, 32 and 48 px, PNG inside the .ico)
//   src/app/apple-icon.png             (180 px, full square: iOS rounds the corners itself)
//   src/app/opengraph-image.png        (1200 x 630, the logo over the brand background)
//   public/icons/icon-192.png, icon-512.png, icon-maskable-512.png   (used by src/app/manifest.ts)
//
// The files are committed, so this only needs to run when the mark changes.
// It is NOT a dependency of the project: it needs `playwright-core` and a Chromium-based
// browser installed somewhere on your machine. Point the script at them with:
//   PLAYWRIGHT_CORE_DIR  folder of the playwright-core package (node_modules/playwright-core)
//   BROWSER_PATH         the browser executable (default: Microsoft Edge on Windows)
// The tab icon (src/app/icon.svg) is hand-drawn SVG and is not touched here.
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const coreDir = process.env.PLAYWRIGHT_CORE_DIR;
if (!coreDir) {
  console.error("Set PLAYWRIGHT_CORE_DIR to the folder of the playwright-core package.");
  process.exit(1);
}
const { chromium } = createRequire(resolve(coreDir, "package.json"))(resolve(coreDir));
const executablePath = process.env.BROWSER_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

// --- the mark, on the 64 x 64 grid of src/components/brand/LogoMark.tsx -------------------
const PATH = "M10 52 L22 14 L42 50 L54 12";
const BLUE = "#0058be";
const AQUA = "#6fd3cf";
const AQUA_ON_LIGHT = "#14948f";

/** The heavy-line mark used for icons, scaled around the center. `scale` 1 fills the grid. */
const iconMark = (scale) => `
  <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">
    <path d="${PATH}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="10" cy="52" r="9.5" fill="#fff"/>
    <circle cx="54" cy="12" r="9.5" fill="${AQUA}"/>
  </g>`;

const square = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%">
  <rect width="64" height="64" fill="${BLUE}"/>${iconMark(scale)}</svg>`;

const rounded = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%">
  <rect width="64" height="64" rx="14" fill="${BLUE}"/>${iconMark(scale)}</svg>`;

// --- the horizontal logo, as in src/components/brand/Logo.tsx (color tone) ---------------
// X crosses at (18, 24); the second line is cut 10 px either side of the crossing.
const wordmark = `
  <g fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 44 V4 L30 44 V4"/>
    <g transform="translate(41 0)"><path d="M24 4 H4 V44 H24 M4 24 H20"/></g>
    <g transform="translate(76 0)">
      <path d="M4 4 L32 44"/><path d="M32 4 L23.74 15.80"/><path d="M12.26 32.20 L4 44"/>
    </g>
    <ellipse cx="138" cy="24" rx="15" ry="20"/>
  </g>`;
const logo = (height) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 204 64" height="${height}" width="${(height * 204) / 64}">
  <defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="10" y1="52" x2="54" y2="12">
    <stop offset="0" stop-color="${BLUE}"/><stop offset="1" stop-color="${AQUA_ON_LIGHT}"/></linearGradient></defs>
  <path d="${PATH}" fill="none" stroke="url(#g)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="10" cy="52" r="7" fill="url(#g)"/><circle cx="54" cy="12" r="7" fill="url(#g)"/>
  <g transform="translate(78 13) scale(0.8)" style="color:#1f2937">${wordmark}</g></svg>`;

// The light brand background (src/components/brand/BrandBackground.module.css).
const ogPage = `<!doctype html><html><body style="margin:0;width:1200px;height:630px;position:relative;overflow:hidden;
  display:flex;align-items:center;justify-content:center;background-color:#f6f9fc;background-image:
  radial-gradient(75% 60% at 50% -12%, #fff 0%, rgba(255,255,255,0) 70%),
  radial-gradient(60% 58% at 10% 104%, rgba(111,211,207,.62) 0%, rgba(111,211,207,0) 72%),
  radial-gradient(52% 58% at 96% 80%, rgba(201,184,240,.68) 0%, rgba(201,184,240,0) 72%),
  radial-gradient(48% 44% at 52% 108%, rgba(150,224,220,.5) 0%, rgba(150,224,220,0) 72%),
  radial-gradient(38% 36% at 6% 4%, rgba(0,88,190,.08) 0%, rgba(0,88,190,0) 72%)">
  <svg style="position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:soft-light;opacity:.6">
    <filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.007 0.012" numOctaves="4" seed="11"/>
    <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.5 -0.45"/></filter>
    <rect width="100%" height="100%" filter="url(#n)"/></svg>
  <div style="position:relative">${logo(170)}</div></body></html>`;

const browser = await chromium.launch({ executablePath });

/** Renders `html` in a page of the given size and returns the PNG bytes. */
async function render(html, width, height, transparent = false) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html);
  const png = await page.screenshot({ type: "png", omitBackground: transparent });
  await page.close();
  return png;
}
const frame = (svg, size) =>
  `<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px">${svg}</body></html>`;

// Packs PNG images into one .ico file (PNG inside .ico is supported by every current browser).
function packIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.png)]);
}

mkdirSync("public/icons", { recursive: true });

// The tab icon is the rounded square. A 16 px render gets a transparent corner.
const ico = [];
for (const size of [16, 32, 48]) {
  ico.push({ size, png: await render(frame(rounded(0.78), size), size, size, true) });
}
writeFileSync("src/app/favicon.ico", packIco(ico));

writeFileSync("src/app/apple-icon.png", await render(frame(square(0.72), 180), 180, 180));
writeFileSync("public/icons/icon-192.png", await render(frame(rounded(0.78), 192), 192, 192, true));
writeFileSync("public/icons/icon-512.png", await render(frame(rounded(0.78), 512), 512, 512, true));
// Maskable: the system crops it to a circle or squircle, so the mark stays inside the central 60%.
writeFileSync("public/icons/icon-maskable-512.png", await render(frame(square(0.6), 512), 512, 512));
writeFileSync("src/app/opengraph-image.png", await render(ogPage, 1200, 630));

await browser.close();
console.log("Icons written.");
