/* 32x32 RGBA .ico for the OG BAAZIGAR store: gradient rounded square + ring.
   Written as a BMP-style ICO so every browser (and Android's chooser) reads it. */
const fs = require('fs');
const path = require('path');

const S = 32;
const px = Buffer.alloc(S * S * 4);

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];

const mint = [59, 245, 163];
const mint2 = [168, 253, 216];
const violet = [143, 123, 255];

const R = 7.5;
const inRounded = (x, y) => {
  const cx = Math.min(Math.max(x, R), S - R);
  const cy = Math.min(Math.max(y, R), S - R);
  return (x - cx) ** 2 + (y - cy) ** 2 <= R * R;
};

for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const i = ((S - 1 - y) * S + x) * 4; // BMP rows are bottom-up
    if (!inRounded(x + 0.5, y + 0.5)) continue;
    const t = (x + y) / (2 * S);
    let c = t < 0.45 ? mix(mint2, mint, t / 0.45) : mix(mint, violet, (t - 0.45) / 0.55);
    // the brand ring, punched dark
    const d = Math.hypot(x + 0.5 - 16, y + 0.5 - 16);
    if (Math.abs(d - 10) < 1.15) c = [4, 18, 11];
    px[i] = Math.round(c[2]);
    px[i + 1] = Math.round(c[1]);
    px[i + 2] = Math.round(c[0]);
    px[i + 3] = 255;
  }
}

const header = Buffer.alloc(40);
header.writeUInt32LE(40, 0);
header.writeInt32LE(S, 4);
header.writeInt32LE(S * 2, 8); // height doubles for the AND mask
header.writeUInt16LE(1, 12);
header.writeUInt16LE(32, 14);
header.writeUInt32LE(0, 16);

const mask = Buffer.alloc((S / 8) * S); // all zero = every pixel opaque
const image = Buffer.concat([header, px, mask]);

const dir = Buffer.alloc(6);
dir.writeUInt16LE(0, 0);
dir.writeUInt16LE(1, 2); // icon
dir.writeUInt16LE(1, 4); // one image

const entry = Buffer.alloc(16);
entry[0] = S;
entry[1] = S;
entry[2] = 0;
entry[3] = 0;
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(image.length, 8);
entry.writeUInt32LE(22, 12);

const out = path.join(__dirname, '..', 'public', 'favicon.ico');
fs.writeFileSync(out, Buffer.concat([dir, entry, image]));
console.log('wrote', out, fs.statSync(out).size, 'bytes');
