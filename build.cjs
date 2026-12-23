// Draws the icons and packs the extension into website/Marks-Tracker.zip. No packages needed.
const fs = require('fs'), zlib = require('zlib');
const T = [...Array(256)].map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (~c) >>> 0; };

// Icon: white check mark on a blue rounded square.
const seg = (x, y, ax, ay, bx, by) => {
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
};
function colour(x, y) {
  const qx = Math.max(Math.abs(x - .5) - .26, 0), qy = Math.max(Math.abs(y - .5) - .26, 0);
  if (Math.hypot(qx, qy) > .22) return null;
  if (Math.min(seg(x, y, .25, .52, .43, .70), seg(x, y, .43, .70, .76, .33)) < .075) return [255, 255, 255];
  return [37, 99, 235];
}
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};
function png(size) {
  const raw = Buffer.alloc(size * (size * 4 + 1)), S = 4;
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const sum = [0, 0, 0]; let hits = 0;
    for (let i = 0; i < S * S; i++) {
      const c = colour((px + (i % S + .5) / S) / size, (py + (Math.floor(i / S) + .5) / S) / size);
      if (c) { hits++; c.forEach((v, k) => sum[k] += v); }
    }
    const at = py * (size * 4 + 1) + 1 + px * 4;
    if (hits) sum.forEach((v, k) => raw[at + k] = Math.round(v / hits));
    raw[at + 3] = Math.round(hits / (S * S) * 255);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head),
    chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
fs.mkdirSync('marks-tracker/icons', { recursive: true });
for (const s of [16, 32, 48, 128]) fs.writeFileSync(`marks-tracker/icons/icon${s}.png`, png(s));
fs.copyFileSync('marks-tracker/icons/icon128.png', 'website/icon.png');

const files = ['manifest.json', 'popup.html', 'popup.css', 'popup.js', 'content.js', 'page-hook.js',
  ...[16, 32, 48, 128].map(s => `icons/icon${s}.png`)].map(f => `marks-tracker/${f}`);
const parts = [], dir = []; let off = 0;
for (const f of files) {
  const d = fs.readFileSync(f), n = Buffer.from(f), h = Buffer.alloc(30), c = Buffer.alloc(46);
  h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(33, 12); h.writeUInt32LE(crc(d), 14);
  h.writeUInt32LE(d.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(n.length, 26);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(33, 14);
  c.writeUInt32LE(crc(d), 16); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(d.length, 24);
  c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
  parts.push(h, n, d); dir.push(c, n); off += 30 + n.length + d.length;
}
const cd = Buffer.concat(dir), end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
fs.writeFileSync('website/Marks-Tracker.zip', Buffer.concat([...parts, cd, end]));
