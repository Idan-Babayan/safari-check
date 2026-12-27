// A phone too busy to answer a touch in time: the page is held for a second as each finger goes down. Does the browser start its own pan or pinch under the open picture?
import { lab, sleep } from './steps.mjs';
const IMG = 'starlight-image-zoom-zoomable img';
export const busy = async (P, OUT, url, tag, rounds = 3) => {
  const L = lab(P, OUT), W = P.screen.w, H = P.screen.h, out = []; let bad = 0;
  for (let i = 0; i < rounds; i++) try {
    L.tagged(`${tag}, busy ${i + 1}: `); await L.face('upright'); await L.visit(url); await L.bring(IMG, 0.45); await L.corner(); const o = await L.step('opened', () => L.tap(IMG), { photo: false });
    await P.js((ms) => { addEventListener('touchstart', () => { const t = performance.now(); while (performance.now() - t < ms); }, { capture: true, passive: true }); }, 1000);
    const d = await L.step('dragged up while busy', () => L.drag(W / 2, H * 0.62, W / 2, H * 0.32, 500, 100), { settle: 2600, photo: false }), p = d.pic === 'open' ? await L.step('pinched while busy', () => L.pinch(W / 2, H * 0.46, 90, 230), { settle: 2600, photo: false }) : d;
    const still = p.pic === 'open' && Math.abs(p.y - o.y) < 1 && p.zoom === 1 && p.win === o.win; if (!still) bad++; out.push(still ? 'held' : `picture ${p.pic}, writeup moved ${(p.y - o.y).toFixed(0)}px, zoom ${p.zoom}, window ${o.win} to ${p.win}`);
  } catch (e) { bad++; out.push('broke: ' + e.message.slice(0, 80)); }
  const says = out.join(' | '); L.say(`BUSY ${tag}: ${says}`); return { good: rounds - bad, bad, says };
};
