// The awkward cases around the open picture, on any build: what a thumb does that the plain test leaves out. It says what happened; what is right is judged by eye.
import { readFileSync } from 'node:fs';
import { lab, sleep } from './steps.mjs';
import { judge } from './test-open-picture.mjs';
const IMG = 'starlight-image-zoom-zoomable img', FOLLOW = readFileSync('rig/follow.js', 'utf8');

export const edges = async (P, OUT, url, tag, { only = /./, film = false } = {}) => {
  const L = lab(P, OUT), { say } = L, W = P.screen.w, H = P.screen.h, ios = !P.back;
  const start = async (name, { open = true, bar = 'small' } = {}) => { L.tagged(`${tag}, ${name}: `); await L.face('upright'); const top = await L.visit(url); await P.js(`return (${FOLLOW})`); await L.bring(IMG, bar === 'small' ? 0.56 : 0.4); await L.bar(bar, Number(top.win.split('x')[1])); const s = await L.step('ready', async () => {}, { photo: false }); await L.corner(); if (open) await L.step('opened', () => L.tap(IMG), { photo: false }); await P.js('return __follow.take()'); return s; };
  const size = async () => { const b = await L.box('.starlight-image-zoom-dialog .starlight-image-zoom-image'); return b ? `picture ${b.w.toFixed(0)}x${b.h.toFixed(0)} at ${b.x.toFixed(0)},${b.y.toFixed(0)}` : 'no picture'; };
  const cases = {
    'Safari\'s small bar tapped': async () => { if (!ios) return; await start('bar tapped'); await L.step('the bar tapped', () => L.tapAt(W / 2, H - 30), { settle: 1800 }); say('       ' + (await size())); await L.step('the picture tapped', () => L.tapAt(W / 2, H * 0.45)); },
    'the page magnified first': async () => {
      await start('magnified first', { open: false }); let b = await L.box(IMG); const [px, py] = await L.screenOf(b.x + b.w / 2, b.y + b.h / 2); await L.step('the writeup pinched to about twice, on the picture', () => L.pinch(px, py, 90, 190));
      b = await L.box(IMG); const s = await L.state(), [vw, vh] = s.vis.split(' at ')[0].split('x').map(Number), [ox, oy] = s.vis.split(' at ')[1].split(',').map(Number); say(`       the picture is at ${b.x.toFixed(0)},${b.y.toFixed(0)} ${b.w.toFixed(0)}x${b.h.toFixed(0)}, the screen sees ${vw}x${vh} at ${ox},${oy}`);
      const midX = (Math.max(b.x, ox) + Math.min(b.x + b.w, ox + vw)) / 2, midY = (Math.max(b.y, oy) + Math.min(b.y + b.h, oy + vh)) / 2, [tx, ty] = await L.screenOf(midX, midY);
      await L.step('the picture tapped', () => L.tapAt(tx, ty)); say('       ' + (await size())); await L.step('dragged', () => L.drag(W / 2, H * 0.6, W / 2, H * 0.4, 350, 200)); say('       ' + (await size())); await L.step('pinched in', () => L.pinch(W / 2, H * 0.47, 220, 70)); say('       ' + (await size())); await P.js('return __follow.take()');
      await L.step('pinched open again', () => L.pinch(W / 2, H * 0.47, 90, 200)); say('       ' + (await size())); say('       ' + JSON.stringify(judge(await P.js('return __follow.take()'), W))); await L.step('tapped', () => L.tapAt(W / 2, H * 0.47)); },
    'one finger lifted first': async () => {
      await start('one finger lifted first'); const x = W / 2 - 30, y = H / 2; await L.step('pinched, one finger lifted, the other went on', () => P.fingers([[0, x, y - 50], [80, x, y - 50], [600, x, y - 120], [900, x + 60, y - 60], [1000, x + 60, y - 60]], [[0, x, y + 50], [80, x, y + 50], [600, x, y + 120], [640, x, y + 120]]));
      say('       ' + JSON.stringify(judge(await P.js('return __follow.take()'), W))); say('       ' + (await size())); },
    'a slow double tap': async () => { await start('slow double tap'); await L.step('tapped twice, half a second apart', () => P.fingers([[[0, W / 2, H * 0.45], [60, W / 2, H * 0.45]], [[560, W / 2, H * 0.45], [620, W / 2, H * 0.45]]])); },
    'a long press': async () => { await start('long press'); await L.step('pressed for a second', () => P.fingers([[0, W / 2, H * 0.45], [1000, W / 2, H * 0.45]])); say('       ' + (await size())); },
    'the browser\'s swipe back': async () => { if (!ios) return; await start('swipe back'); await L.step('swiped in from the left edge', () => P.fingers([[0, 1, H * 0.5], [40, 1, H * 0.5], [340, 260, H * 0.5], [400, 260, H * 0.5]]), { settle: 2500 }).catch((e) => say('       the page is gone: ' + e.message.slice(0, 80))); },
    'turned and back, nothing open': async () => { const a = await start('turned, nothing open', { open: false }); await L.step('turned', () => L.face('left')); await L.face('upright'); const z = await L.step('turned back', async () => {}); say(`       the writeup moved ${(z.y - a.y).toFixed(0)}px over the two turns`); },
    'turned and back, a picture open': async () => { const a = await start('turned, picture open'); const m = await L.step('turned', () => L.face('left')); await L.face('upright'); const z = await L.step('turned back', async () => {}); say(`       the picture was ${m.pic} after the turn; the writeup moved ${(z.y - a.y).toFixed(0)}px over the two turns`); },
    'pinched in at its fitted size': async () => { await start('pinched in'); await L.step('pinched in', () => L.pinch(W / 2, H / 2, 260, 80), { settle: 2500 }); say('       ' + (await size())); if (P.recover) { L.forget(); await L.corner(); await L.step('back at the page', async () => {}); } },
  };
  for (const [name, f] of Object.entries(cases)) { if (!only.test(name)) continue; const t = film ? await L.film(name) : null; try { say(`--- ${tag}: ${name}`); await f(); } catch (e) { say(`BROKE ${name}: ${e.message.slice(0, 300)}`); } finally { if (t) await t.stop(); } }
};
