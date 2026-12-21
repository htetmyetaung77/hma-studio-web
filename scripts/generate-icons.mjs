// Generate the PWA icons (icon-192.png, icon-512.png) at build time.
//
// The PNGs are generated instead of committed so the repository stays
// text-only (the GitHub snapshot push used for this repo cannot carry
// binary files). The design matches src/assets/favicon.svg: charcoal
// background, gold rounded-square border, gold "P5".
//
// Pure Node.js built-ins only (zlib for PNG compression) — no extra
// dependencies. Shapes are drawn in a 512x512 design space with 4x
// supersampling for anti-aliased edges, then downsampled.
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BG = [0x0d, 0x0d, 0x0f];
const GOLD = [0xc9, 0xa2, 0x4b];

// --- geometry helpers -------------------------------------------------------

// Signed distance to a rounded rectangle centered at (cx, cy).
function roundedRectSdf(x, y, cx, cy, halfW, halfH, radius) {
  const qx = Math.abs(x - cx) - (halfW - radius);
  const qy = Math.abs(y - cy) - (halfH - radius);
  const ax = Math.max(qx, 0);
  const ay = Math.max(qy, 0);
  return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - radius;
}

// Sample a quadratic Bezier curve into polygon points.
function quad(p0, p1, p2, steps = 24) {
  const pts = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    pts.push([
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    ]);
  }
  return pts;
}

// --- glyphs (bold sans "P" and "5", local coords: height 138) ---------------

function glyphP(ox, oy) {
  const outer = [
    [ox, oy],
    [ox + 56, oy],
    ...quad([ox + 56, oy], [ox + 96, oy + 4], [ox + 96, oy + 38]),
    ...quad([ox + 96, oy + 38], [ox + 96, oy + 74], [ox + 56, oy + 76]),
    [ox + 32, oy + 76],
    [ox + 32, oy + 150],
    [ox, oy + 150],
  ];
  const counter = [
    [ox + 32, oy + 27],
    [ox + 58, oy + 27],
    ...quad([ox + 58, oy + 27], [ox + 72, oy + 38], [ox + 58, oy + 49]),
    [ox + 32, oy + 49],
  ];
  return [outer, counter];
}

function glyph5(ox, oy) {
  const body = [
    [ox + 14, oy],
    [ox + 90, oy],
    [ox + 88, oy + 30],
    [ox + 42, oy + 30],
    [ox + 40, oy + 54],
    ...quad([ox + 40, oy + 54], [ox + 64, oy + 44], [ox + 82, oy + 60]),
    ...quad([ox + 82, oy + 60], [ox + 96, oy + 76], [ox + 92, oy + 108]),
    ...quad([ox + 92, oy + 108], [ox + 86, oy + 150], [ox + 46, oy + 150]),
    ...quad([ox + 46, oy + 150], [ox + 10, oy + 150], [ox + 6, oy + 120]),
    [ox + 10, oy + 104],
    [ox + 36, oy + 108],
    ...quad([ox + 36, oy + 108], [ox + 58, oy + 116], [ox + 62, oy + 100]),
    ...quad([ox + 62, oy + 100], [ox + 64, oy + 80], [ox + 44, oy + 76]),
    [ox + 12, oy + 78],
  ];
  return [body];
}

// "P5" block: P width 96, gap 16, 5 width 96 => 208 wide, 150 tall,
// centered in the 512 design space.
const GLYPHS = [...glyphP(152, 181), ...glyph5(264, 181)];

// X-intervals of the glyphs on a horizontal scanline (even-odd fill).
function glyphSpans(y) {
  const xs = [];
  for (const poly of GLYPHS) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if (yi > y !== yj > y) xs.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
    }
  }
  xs.sort((a, b) => a - b);
  const spans = [];
  for (let i = 0; i + 1 < xs.length; i += 2) spans.push([xs[i], xs[i + 1]]);
  return spans;
}

// --- rasterize with supersampling -------------------------------------------

function render(size) {
  const SS = 4;
  const scale = 512 / size;
  const coverage = new Float32Array(size * size);
  for (let row = 0; row < size * SS; row++) {
    const y = ((row + 0.5) / SS) * scale;
    const spans = glyphSpans(y);
    const py = Math.floor(row / SS);
    for (let col = 0; col < size * SS; col++) {
      const x = ((col + 0.5) / SS) * scale;
      // Rounded-square border: inset ~40, radius ~94, stroke ~15.
      let gold = Math.abs(roundedRectSdf(x, y, 256, 256, 216, 216, 94)) <= 7.5;
      if (!gold) {
        for (const [x0, x1] of spans) {
          if (x >= x0 && x < x1) {
            gold = true;
            break;
          }
        }
      }
      if (gold) coverage[py * size + Math.floor(col / SS)] += 1 / (SS * SS);
    }
  }
  const rgba = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const t = coverage[i];
    rgba[i * 4] = Math.round(BG[0] + (GOLD[0] - BG[0]) * t);
    rgba[i * 4 + 1] = Math.round(BG[1] + (GOLD[1] - BG[1]) * t);
    rgba[i * 4 + 2] = Math.round(BG[2] + (GOLD[2] - BG[2]) * t);
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}

// --- minimal PNG encoder ----------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// --- main -------------------------------------------------------------------

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets');
mkdirSync(outDir, { recursive: true });
for (const size of [192, 512]) {
  const png = encodePng(size, render(size));
  writeFileSync(join(outDir, `icon-${size}.png`), png);
  console.log(`generated src/assets/icon-${size}.png (${png.length} bytes)`);
}
