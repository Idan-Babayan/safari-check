// What Safari reports on a page the reader has magnified: the visual viewport, innerWidth, the rectangle of a fixed element and a touch's clientX, in pairs that say which corner each
// is counted from. Then what a modal dialog does to such a page as it opens, plain and put over the part on the screen, with the page's scroll padding and without. Nothing is judged.
import P from '../rig/phone.mjs';
import { lab, sleep } from '../rig/steps.mjs';
const OUT = process.env.OUT, L = lab(P, OUT), { say } = L, PAGE = 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/', IMG = 'starlight-image-zoom-zoomable img';

const PROBE = `(() => {
  if (window.__z) return 'again';
  const root = document.documentElement, vv = visualViewport, r = (n) => Math.round(n * 100) / 100, box = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return [q.x, q.y, q.width, q.height].map(r).join(' '); };
  const make = (css) => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;' + css; document.body.append(e); return e; };
  const corner = make('left:0;top:0;width:10px;height:10px'), inset = make('inset:0'), dyn = make('left:0;top:0;width:100dvw;height:100dvh'), small = make('left:0;top:0;width:100svw;height:100svh'), large = make('left:0;top:0;width:100lvw;height:100lvh');
  const env = make('left:0;top:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)');
  const page = document.createElement('div'); page.style.cssText = 'position:absolute;left:0;top:0;width:10px;height:10px;visibility:hidden'; root.append(page);
  const name = (n) => (n && n.nodeType === 1 ? n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.classList[0] ? '.' + n.classList[0] : '') : String(n && n.nodeName));
  const eye = () => 'offset ' + r(vv.offsetLeft) + ',' + r(vv.offsetTop) + ' page ' + r(vv.pageLeft) + ',' + r(vv.pageTop) + ' size ' + r(vv.width) + 'x' + r(vv.height) + ' scale ' + r(vv.scale);
  const look = () => ({ eye: eye(), inner: innerWidth + 'x' + innerHeight, outer: outerWidth + 'x' + outerHeight, layout: root.clientWidth + 'x' + root.clientHeight, scroll: r(scrollX) + ',' + r(scrollY), html: box(root), absolute: box(page), fixed: box(corner), inset0: box(inset), dv: box(dyn) + ' (' + dyn.offsetWidth + 'x' + dyn.offsetHeight + ')', sv: box(small), lv: box(large), header: box(document.querySelector('header')), img: box(document.querySelector('${IMG}')), env: getComputedStyle(env).padding, padTop: getComputedStyle(root).scrollPaddingTop });
  let log = []; const t0 = performance.now(), put = (e) => log.push({ t: Math.round(performance.now() - t0), ...e });
  const spot = (t) => ({ client: r(t.clientX) + ',' + r(t.clientY), page: r(t.pageX) + ',' + r(t.pageY), screen: r(t.screenX) + ',' + r(t.screenY) });
  for (const type of ['touchstart', 'pointerdown', 'mousedown', 'click']) addEventListener(type, (e) => { const t = type === 'touchstart' ? e.changedTouches[0] : e; put({ e: type, ...spot(t), on: name(e.target), hit: name(document.elementFromPoint(t.clientX, t.clientY)), fixed: box(corner), img: box(document.querySelector('${IMG}')), eye: eye(), scroll: r(scrollX) + ',' + r(scrollY) }); }, { capture: true, passive: true });
  // A dialog as the plugin makes it, its button first in the top left corner. What the page does then is followed for a while.
  const trial = (how) => {
    const portal = document.createElement('div'), d = document.createElement('dialog'), b = document.createElement('button'), zoom = root.clientWidth / vv.width, old = root.style.scrollPaddingTop, lock = document.body.style.overflow;
    d.style.cssText = 'background:rgba(0,120,255,.35);border:0;height:100dvh;width:100dvw;margin:0;max-height:none;max-width:none;overflow:hidden;padding:0;position:fixed;outline:none;' + (how.placed ? 'transform-origin:0 0;transform:translate(' + vv.offsetLeft + 'px,' + vv.offsetTop + 'px) scale(' + 1 / zoom + ')' : '');
    b.style.cssText = 'position:absolute;left:20px;top:20px;width:44px;height:44px;margin:0'; d.append(b); portal.append(d);
    if (how.pad === 0) root.style.scrollPaddingTop = '0px'; if (how.lock) document.body.style.overflow = 'hidden';
    const at = (when) => put({ e: 'trial', how: JSON.stringify(how), when, dialog: box(d), button: box(b), eye: eye(), scroll: r(scrollX) + ',' + r(scrollY), fixed: box(corner), inner: innerWidth + 'x' + innerHeight });
    at('before'); document.body.append(portal); d.showModal(); at('open'); requestAnimationFrame(() => at('frame'));
    for (const ms of [100, 300, 700, 1300]) setTimeout(() => at(ms + 'ms'), ms);
    setTimeout(() => { portal.remove(); root.style.scrollPaddingTop = old; document.body.style.overflow = lock; put({ e: 'trial', how: JSON.stringify(how), when: 'removed', eye: eye(), scroll: r(scrollX) + ',' + r(scrollY) }); }, 1500);
    setTimeout(() => put({ e: 'trial', how: JSON.stringify(how), when: 'removed 500ms ago', eye: eye(), scroll: r(scrollX) + ',' + r(scrollY) }), 2000);
  };
  window.__z = { look, trial, box, take: () => { const l = log; log = []; return l; } };
  return 'on';
})()`;

const print = (o, pad = '       ') => say(pad + Object.entries(o).map(([k, v]) => `${k}: ${v}`).join(' | '));
const look = async (what) => { say(`LOOK ${what}`); print(await P.js('return __z.look()')); };
const took = async () => { for (const e of await P.js('return __z.take()')) print(e, '         '); };
// Touches at known points of the screen, slid too far for a tap, so nothing opens.
const touch = async (what, ...spots) => { for (const [x, y] of spots) { say(`TOUCH ${what}, at ${x},${y} of the screen`); await P.fingers([[0, x, y], [60, x, y], [260, x + 90, y], [330, x + 90, y]]); await sleep(1200); await took(); say(`         picture ${(await L.state()).pic}`); } };
const trial = async (how) => { await P.js(`__z.take(); __z.trial(${JSON.stringify(how)})`); await sleep(900); await L.shot(`trial ${JSON.stringify(how)}`); await sleep(1700); say(`TRIAL ${JSON.stringify(how)}`); await took(); };
const visit = async (n) => { await L.visit(`${PAGE}?n=${n}`); say('probe ' + await P.js(`return (${PROBE})`)); };

const round = async (way, n) => {
  L.tagged(`${way}: `); await L.face(way); await visit(n); await L.bring(IMG, 0.5); await L.corner(); await look(`${way}, at its own size`);
  const W = way === 'upright' ? P.screen.w : P.screen.h, H = way === 'upright' ? P.screen.h : P.screen.w;
  await touch('at its own size', [W * 0.3, H * 0.75], [W * 0.6, H * 0.8]);
  const b = await L.box(IMG), [px, py] = await L.screenOf(b.x + b.w * 0.3, b.y + b.h * 0.35);
  await L.step('pinched the writeup open on the picture, off its middle', () => L.pinch(px, py, 80, 215, { angle: way === 'upright' ? 90 : 0, hold: 300 }), { settle: 1800 }); await took(); await look(`${way}, magnified`);
  await touch('magnified', [W * 0.3, H * 0.45], [W * 0.6, H * 0.7]);
  await L.step('panned', () => L.drag(W * 0.6, H * 0.62, W * 0.4, H * 0.5, 400, 300), { settle: 1500 }); await took(); await look(`${way}, magnified and panned`); await touch('magnified and panned', [W * 0.5, H * 0.5]);
  for (const how of [{ placed: false }, { placed: true }, { placed: true, pad: 0 }, { placed: true, pad: 0, lock: true }, { placed: false, pad: 0 }]) await trial(how);
  await look(`${way}, after the trials`);
};

await P.start(say); say(P.name);
for (const [way, n] of [['upright', 1], ['left', 2]]) try { await round(way, n); } catch (e) { say(`BROKE ${way}: ${e.stack.slice(0, 500)}`); }
// Today's open picture on a magnified page, and what a turn does to the zoom.
try {
  L.tagged("today's picture: "); await L.face('upright'); await visit(3); await L.bring(IMG, 0.5); await L.corner(); const b = await L.box(IMG), [px, py] = await L.screenOf(b.x + b.w * 0.3, b.y + b.h * 0.35);
  await L.step('magnified', () => L.pinch(px, py, 80, 215, { hold: 300 }), { settle: 1800 }); await look('before the tap'); await P.js('return __z.take()');
  await L.step('tapped where the fingers were', () => L.tapAt(px, py), { settle: 1500 }); await took(); await look('after the tap');
  say('       ' + JSON.stringify(await P.js(() => { const d = document.querySelector('.starlight-image-zoom-dialog'); if (!d) return 'no dialog'; const i = d.querySelector('.starlight-image-zoom-image'), b = d.querySelector('button'); return { dialog: __z.box(d), picture: __z.box(i), style: i.getAttribute('style'), home: i.dataset.zoomTransform, button: __z.box(b), ring: b.matches(':focus-visible') + ' ' + getComputedStyle(b).outlineStyle, arrows: getComputedStyle(b).color, ink: getComputedStyle(document.documentElement).getPropertyValue('--tp-hud-ink') }; })));
  await L.step('tapped again', () => L.tapAt(px, py), { settle: 1500 }); await took(); await look('after the second tap');
  await L.step('turned', () => L.face('left'), { settle: 1500 }); await look('turned, magnified before'); await L.step('turned back', () => L.face('upright'), { settle: 1500 }); await look('turned back');
} catch (e) { say(`BROKE today: ${e.stack.slice(0, 500)}`); }
await P.turn('upright').catch(() => {});
process.exit();
