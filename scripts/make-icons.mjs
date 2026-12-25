/**
 * 零依赖生成扩展 PNG 图标（渐变紫底 + 白色信封 + M 形封蜡感）。
 * 使用 zlib 手写 PNG 编码，避免外部二进制资源。
 * 运行：node scripts/make-icons.mjs
 */
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'extension/icons');
mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(size, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

// 简单圆角矩形判定
function insideRoundedRect(x, y, x0, y0, w, h, r) {
  if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return false;
  const cx = x < x0 + r ? x0 + r : x > x0 + w - r ? x0 + w - r : x;
  const cy = y < y0 + r ? y0 + r : y > y0 + h - r ? y0 + h - r : y;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function draw(size) {
  const buf = Buffer.alloc(size * size * 4);
  const S = size;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      // 渐变背景 #6366f1 -> #a855f7 -> #ec4899
      const t = (x + y) / (2 * S);
      let r = Math.round(99 + (236 - 99) * Math.max(0, (t - 0.35) / 0.65));
      let g = Math.round(102 + (72 - 102) * t);
      let b = Math.round(241 + (153 - 241) * t);
      let a = 255;
      if (!insideRoundedRect(x, y, 0.5, 0.5, S - 1, S - 1, S * 0.22)) {
        a = 0;
      } else {
        // 白色信封主体
        const ex0 = S * 0.18, ey0 = S * 0.30, ew = S * 0.64, eh = S * 0.44, er = S * 0.07;
        if (insideRoundedRect(x, y, ex0, ey0, ew, eh, er)) {
          r = 255; g = 255; b = 255;
          // 信封 V 形封口（品牌紫）
          const nx = (x - ex0) / ew;
          const ny = (y - ey0) / eh;
          const vLine = Math.abs(ny - nx * 0.62 - 0.06);
          const inFlap = ny < 0.68 && ny > Math.abs(nx - 0.5) * 1.25 + 0.04;
          if (inFlap || (ny < 0.12 + Math.abs(nx - 0.5) * 1.15 && ny > 0.02)) {
            r = 129; g = 140; b = 248;
          }
          if (vLine < 0.025 && ny < 0.62) { r = 99; g = 102; b = 241; }
        }
        // 顶部小封蜡圆点
        const wx = S * 0.5, wy = S * 0.30, wr = S * 0.085;
        if ((x - wx) ** 2 + (y - wy) ** 2 <= wr * wr) { r = 236; g = 72; b = 153; }
        const wr2 = S * 0.04;
        if ((x - wx) ** 2 + (y - wy) ** 2 <= wr2 * wr2) { r = 255; g = 255; b = 255; }
      }
      buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = a;
    }
  }
  return encodePng(size, buf);
}

for (const s of [16, 32, 48, 128]) {
  writeFileSync(resolve(outDir, `icon${s}.png`), draw(s));
  console.log('icon', s, 'generated');
}
