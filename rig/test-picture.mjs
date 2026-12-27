// Idan's report: a picture opened and enlarged shuts by itself and the writeup jumps. Open the first picture, pinch it open, drag it with one finger, tap it twice,
// shut it with a tap, and say after each step what the phone and the page did, what shut the picture, and where the writeup is left.
import { lab, sleep } from './steps.mjs';
const IMG = 'starlight-image-zoom-zoomable img';

export const picture = async (P, OUT, url, tag, { bar = 'small', film = true, drags = ['up', 'down', 'left', 'right'], last = true } = {}) => {
  const L = lab(P, OUT); L.tagged(`${tag}: `); const { say } = L;
  await L.visit(url); const f = film ? await L.film('film') : null; let shutBy = null, shutAt = null;
  const note = (label, s) => { const c = s.events.find((e) => e.e === 'PICTURE CLOSES'); if (c && !shutBy) { shutBy = c.by; shutAt = label; } return s; };
  try {
    await L.bring(IMG, 0.45);
    if (bar === 'large') { const z = await L.corner(); await L.drag(z.x + 40, z.y + 250, z.x + 40, z.y + 330, 250, 200); await sleep(700); }
    const before = await L.step('ready', async () => {}); await L.corner();
    note('tap', await L.step('tapped the picture', () => L.tap(IMG)));
    const [x, y] = await L.screenOf(205, Number(before.win.split('x')[1]) / 2);
    note('pinch', await L.step('pinched open', () => L.pinch(x, y, 80, 240)));
    const to = { up: [0, -170], down: [0, 170], left: [-150, 0], right: [150, 0] };
    for (const d of drags) { if (shutBy) break; const [dx, dy] = to[d]; note(`drag ${d}`, await L.step(`dragged ${d}`, () => L.drag(x - dx / 2, y - dy / 2, x + dx / 2, y + dy / 2, 350))); }
    if (!shutBy) note('double tap', await L.step('tapped twice', () => L.doubleTap(x, y)));
    if (!shutBy && last) note('last tap', await L.step('tapped to shut', () => L.tapAt(x, y)));
    const after = await L.step('afterwards', async () => {}, { settle: 700 });
    const r = { shutBy, shutAt, zoomBefore: before.zoom, zoomAfter: after.zoom, yBefore: before.y, yAfter: after.y, moved: Math.round((after.y - before.y) * 10) / 10, left: after.pic, winBefore: before.win, winAfter: after.win };
    say(`RESULT ${tag}: ${JSON.stringify(r)}`); return r;
  } finally { if (f) await f.stop(); }
};
