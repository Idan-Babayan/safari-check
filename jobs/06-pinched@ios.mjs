// dev as it is, on a page the reader has pinched first: what Safari does with the zoom, the page and the field as the search opens, at the top of a page and lower down.
import P from '../rig/phone.mjs';
import { tools, sleep, OPEN } from '../rig/search-tools.mjs';
process.env.CALM ??= '45'; const OUT = process.env.OUT; await P.start(); const T = tools(P, OUT), { L } = T, { say } = L, PAGE = 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/';
for (const y of [0, 1500]) try {
  L.tagged(`pinched, from ${y}: `); await T.ready(PAGE, { y }); await L.step('pinched', () => L.pinch(260, 420, 80, 220, { hold: 250 }), { settle: 1900, photo: false });
  for (let i = 0; i < 4; i++) { const b = await L.box(OPEN), s = await L.state(), [ex, ey] = s.eye, [vw, vh] = s.vis.split(' at ')[0].split('x').map(Number); if (b.x >= ex && b.x + b.w <= ex + vw && b.y >= ey && b.y + b.h <= ey + vh) break; await L.step('moved', () => L.drag(300, 300, 90, 640, 300, 150), { settle: 1000, photo: false }); }
  await L.step('ready', async () => {}, { settle: 300 }); const o = await T.open('open'); say(`OPEN from ${y}: ${T.line(o.s)} zoom ${o.s.scale}; the phone says ${JSON.stringify(o.native)}`); T.story(o.l);
  await P.type('bandit'); await sleep(2500); await L.shot('typed'); const t = await T.read(); say(`TYPED: ${T.line(t)} zoom ${t.scale}`);
  await P.js(() => document.querySelector('site-search dialog').close()); await sleep(1500); await L.step('shut', async () => {});
} catch (e) { say(`BROKE ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
process.exit();
