// Custom minimalist Indian Rupee + CTC split bars icon for in-ctc-inhand (#f5f3ec ink on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.044;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Stylized ₹ glyph (upper half) + 3-segment CTC split bar (lower half)
      const dTop = distToSegment(u, v, n * 0.30, n * 0.22, n * 0.70, n * 0.22);
      const dMid = distToSegment(u, v, n * 0.30, n * 0.35, n * 0.66, n * 0.35);
      const dCurve1 = distToSegment(u, v, n * 0.55, n * 0.22, n * 0.55, n * 0.41);
      const dCurve2 = distToSegment(u, v, n * 0.55, n * 0.41, n * 0.32, n * 0.49);
      const dDiag = distToSegment(u, v, n * 0.34, n * 0.49, n * 0.64, n * 0.66);

      const inBarY = v >= n * 0.74 && v <= n * 0.82;
      const barSeg1 = inBarY && u >= n * 0.18 && u <= n * 0.56; // In-hand
      const barSeg2 = inBarY && u >= n * 0.59 && u <= n * 0.71; // EPF/Gratuity
      const barSeg3 = inBarY && u >= n * 0.74 && u <= n * 0.82; // TDS/PT

      const isRupee = Math.min(dTop, dMid, dCurve1, dCurve2, dDiag) < stroke;
      let color = 0x2f5746;
      if (isRupee || barSeg1) color = 0xf5f3ec;
      else if (barSeg2) color = 0xd9a441;
      else if (barSeg3) color = 0xd46a5e;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
