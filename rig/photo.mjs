// What a photograph of the screen proves and no script can: where the ink of a letter really is. A browser tells a page where its own words stand, but never where those typed into a field do.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

// The pixels of a PNG as both phones save one: 8 bits a channel, not interlaced.
export const pixels = (file) => {
  const b = readFileSync(file), parts = []; let w = 0, h = 0, n = 0;
  for (let at = 8; at < b.length; at += b.readUInt32BE(at) + 12) {
    const type = b.toString('latin1', at + 4, at + 8), body = b.subarray(at + 8, at + 8 + b.readUInt32BE(at));
    if (type === 'IHDR') { [w, h, n] = [body.readUInt32BE(0), body.readUInt32BE(4), { 2: 3, 6: 4 }[body[9]]]; if (body[8] !== 8 || !n || body[12]) throw new Error(`a PNG of another kind: ${file}`); } else if (type === 'IDAT') parts.push(body);
  }
  const raw = inflateSync(Buffer.concat(parts)), row = w * n, px = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) {
    const from = y * (row + 1), how = raw[from], to = y * row;
    for (let i = 0; i < row; i++) {
      const left = i < n ? 0 : px[to + i - n], up = y ? px[to + i - row] : 0, corner = i < n || !y ? 0 : px[to + i - row - n]; let add = 0;
      if (how === 1) add = left; else if (how === 2) add = up; else if (how === 3) add = (left + up) >> 1; else if (how === 4) { const p = left + up - corner, a = Math.abs(p - left), c = Math.abs(p - up), d = Math.abs(p - corner); add = a <= c && a <= d ? left : c <= d ? up : corner; }
      px[to + i] = raw[from + 1 + i] + add;
    }
  }
  return { w, h, at: (x, y) => { const i = y * row + x * n; return [px[i], px[i + 1], px[i + 2]]; } };
};

// The ink in a box of the photograph, in its pixels: its edges, and how strongly it stands out. The box's commonest colour is its ground.
export const ink = (photo, { x, y, w, h }) => {
  const spots = [], grounds = new Map(); for (let j = Math.round(y); j < y + h; j++) for (let i = Math.round(x); i < x + w; i++) { const c = photo.at(i, j), k = c.join(); spots.push([i, j, c]); grounds.set(k, (grounds.get(k) ?? 0) + 1); }
  const ground = [...grounds].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number), off = ([, , c]) => c.reduce((s, v, i) => s + Math.abs(v - ground[i]), 0), most = spots.reduce((m, s) => Math.max(m, off(s)), 0);
  const inked = spots.filter((s) => off(s) > most / 2), edge = (i, f) => inked.reduce((m, s) => f(m, s[i]), inked[0][i]);
  return { left: edge(0, Math.min), right: edge(0, Math.max), top: edge(1, Math.min), bottom: edge(1, Math.max), strength: most };
};
