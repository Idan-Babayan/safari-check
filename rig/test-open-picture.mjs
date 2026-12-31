// The open picture passes when it follows the fingers and nothing else changes size, it shuts only on a tap, its button, Escape, Android's
// back gesture or a turn, the writeup is then where and as large as it was, and the button stays in reach. A tap leaves no ring on that button, the arrows wear the
// site's own ink, and the picture shows no caption.
import { readFileSync } from 'node:fs';
import { lab, sleep } from './steps.mjs';

const IMG = 'starlight-image-zoom-zoomable img', CLOSE = '.starlight-image-zoom-dialog .starlight-image-zoom-control', FOLLOW = readFileSync('rig/follow.js', 'utf8');
const near = (a, b, by) => Math.abs(a - b) <= by;

// Read in the page: whether the open picture's button wears its ring, whether there is a caption, and the colour of the arrows in both zoom buttons, the writeup's and the
// dialog's, against the ink they have to wear, in both themes.
export const looks = () => {
  const root = document.documentElement, d = document.querySelector('.starlight-image-zoom-dialog'), b = d && d.querySelector('button'), was = root.dataset.theme, p = document.createElement('i'), arrows = {};
  p.style.color = 'var(--tp-hud-ink)'; document.body.append(p);
  for (const t of ['dark', 'light']) { root.dataset.theme = t; const ink = getComputedStyle(p).color; arrows[t] = [document.querySelector('starlight-image-zoom-zoomable button'), b].map((n) => (n ? getComputedStyle(n).color : 'none')).map((c) => (c === ink ? 'ink' : c)).join(' '); }
  root.dataset.theme = was; p.remove(); return { ring: Boolean(b) && b.matches(':focus-visible') && getComputedStyle(b).outlineStyle !== 'none', caption: Boolean(d && d.querySelector('figcaption')), arrows, claims: d ? getComputedStyle(d).touchAction : '' };
};

// How far the picture strayed from under the fingers, in points: the spot of it that was between them at the start of the gesture, against where they are now.
export const judge = (rows, W) => {
  const groups = new Map(); for (const r of rows) { const k = `${r.g}/${r.f.length}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
  const out = [];
  for (const g of groups.values()) {
    if (g.length < 3) continue; const mid = (r) => [r.f.reduce((s, p) => s + p[0], 0) / r.f.length, r.f.reduce((s, p) => s + p[1], 0) / r.f.length], apart = (r) => (r.f.length > 1 ? Math.hypot(r.f[0][0] - r.f[1][0], r.f[0][1] - r.f[1][1]) : 1);
    const a = g[0], m0 = mid(a), q = [(m0[0] - a.img[0]) / a.img[2], (m0[1] - a.img[1]) / a.img[3]]; let worst = 0, size = 0, travel = 0;
    for (const r of g) { const m = mid(r); worst = Math.max(worst, Math.hypot(r.img[0] + q[0] * r.img[2] - m[0], r.img[1] + q[1] * r.img[3] - m[1])); if (r.f.length > 1) size = Math.max(size, Math.abs(r.img[2] / a.img[2] / (apart(r) / apart(a)) - 1)); travel = Math.max(travel, Math.hypot(m[0] - m0[0], m[1] - m0[1])); }
    out.push({ fingers: a.f.length, frames: g.length, strays: +worst.toFixed(1), sizeOff: +(size * 100).toFixed(1), travel: +travel.toFixed(0), from: a.img[2] / W, to: g.at(-1).img[2] / W, zoom: Math.max(...g.map((r) => r.zoom)), still: ['button', 'caption', 'header'].every((k) => g.every((r) => !a[k] || (near(r[k][2], a[k][2], 0.6) && near(r[k][3], a[k][3], 0.6) && near(r[k][0], a[k][0], 0.6) && near(r[k][1], a[k][1], 0.6)))) });
  }
  return out;
};

export const openPicture = async (P, OUT, url, tag, { ways = ['upright'], ends = ['tap', 'button', 'Escape', 'back', 'turn', 'double tap'], film = true, bar = 'small' } = {}) => {
  const L = lab(P, OUT), { say, verdict } = L;
  for (const way of ways) for (const end of ends) {
    if (end === 'back' && !P.back) continue;
    L.tagged(`${tag} ${way}, bar ${bar}, shut by ${end}: `); let f = null;
    try {
      await L.face(way); const top = await L.visit(url); await P.js(`return (${FOLLOW})`); if (film) f = await L.film('film');
      await L.bring(IMG, bar === 'small' ? 0.56 : 0.4); await L.bar(bar, Number(top.win.split('x')[1])); const before = await L.step('ready', async () => {}, { photo: false }); await L.corner();
      const opened = await L.step('tapped the picture', () => L.tap(IMG)); if (!verdict(opened.pic === 'open', 'a tap opens the picture')) continue;
      const pic = () => L.box('.starlight-image-zoom-image'), fit = await pic(), button0 = await L.box(CLOSE), [ww, wh] = opened.win.split('x').map(Number), l = await P.js(looks); await P.js('return __follow.take()');
      verdict(!l.ring, 'its button wears no ring after a tap'); verdict(l.arrows.dark === 'ink ink' && l.arrows.light === 'ink ink', `the arrows in both buttons wear the site's ink, in both themes (${JSON.stringify(l.arrows)})`); verdict(!l.caption, 'there is no caption');
      // Safari needs both ways of claiming a touch, and the second makes Chrome for Android deaf to the gesture after a tap.
      verdict((l.claims === 'none') === !P.back, `touch-action: none is on ${P.back ? 'an iPhone alone' : 'as well'} (${l.claims})`);
      // Two fingers, off the picture's middle, so that a picture that grew about its own middle would slide away from under them.
      const [x, y] = await L.screenOf(fit.x + fit.w * 0.36, fit.y + fit.h * 0.42), r = Math.min(wh, ww) < 420 && way !== 'upright' ? 0.8 : 1;
      let s = await L.step('pinched open', () => L.pinch(x, y, 90 * r, 230 * r, { angle: way === 'upright' ? 90 : 0, hold: 200 })); let j = judge(await P.js('return __follow.take()'), fit.w); say(`       ${JSON.stringify(j)}`);
      const big = await pic(), two = j.filter((g) => g.fingers === 2 && g.to > 1.3);
      verdict(s.pic === 'open' && s.zoom === 1, `it stays open and the page is not magnified (zoom ${s.zoom})`); verdict(near(big ? big.w / fit.w : 0, 230 / 90, 0.12), `the picture grew as the fingers spread, ${(big ? big.w / fit.w : 0).toFixed(2)} times for ${(230 / 90).toFixed(2)}`);
      verdict(two.length > 0 && two.every((g) => g.strays <= 3 && g.sizeOff <= 2 && g.still && g.zoom === 1), 'it stayed under the two fingers, and nothing else moved or changed size');
      s = await L.step('dragged with one finger', () => L.drag(x + 60, y + 30, x - 30, y - 40, 420, 250)); j = judge(await P.js('return __follow.take()'), fit.w).filter((g) => g.fingers === 1 && g.travel > 20); say(`       ${JSON.stringify(j)}`);
      verdict(s.pic === 'open' && j.length > 0 && j.every((g) => g.strays <= 3 && g.still && g.zoom === 1), 'it stayed under the one finger, and nothing else moved or changed size');
      // A finger that rests before it moves, as a careful reader's does. Left to itself Safari takes such a touch away from the page and sends a click for it.
      s = await L.step('rested, then dragged slowly', () => P.fingers([[0, x, y], [380, x, y], [1150, x + 44, y + 30], [1300, x + 44, y + 30]])); j = judge(await P.js('return __follow.take()'), fit.w).filter((g) => g.fingers === 1 && g.travel > 20); say(`       ${JSON.stringify(j)}`);
      if (!verdict(s.pic === 'open' && j.length > 0 && j.every((g) => g.strays <= 3 && g.still && g.zoom === 1) && !s.events.some((e) => e.e === 'touch taken over'), 'a slow drag is followed as well, and nobody takes the touch away')) continue;
      // Hard strokes in all four directions, the ones that move a browser's bar. They start clear of the edges, where a stroke is the phone's own back gesture.
      const mx = way === 'upright' ? P.screen.w / 2 : P.screen.h / 2, my = way === 'upright' ? P.screen.h / 2 : P.screen.w * 0.55;
      for (const [dx, dy] of [[0, -300], [0, 300], [-240, 0], [240, 0]]) { const k = way === 'upright' ? 1 : 0.6; await L.drag(mx - (dx * k) / 2, my - (dy * k) / 2, mx + (dx * k) / 2, my + (dy * k) / 2, 180); await sleep(350); }
      s = await L.step('four hard strokes', async () => {}); const b = await L.box(CLOSE), reach = await P.js((q) => { const n = document.querySelector(q); if (!n) return false; const v = n.getBoundingClientRect(); return n.contains(document.elementFromPoint(v.x + v.width / 2, v.y + v.height / 2)); }, CLOSE);
      verdict(s.pic === 'open' && s.zoom === 1 && s.y === opened.y, `still open after them, the writeup behind it unmoved (y ${s.y})`);
      verdict(b && button0 && near(b.w, button0.w, 0.6) && near(b.x + b.w, Number(s.win.split('x')[0]) - (opened.win.split('x')[0] - button0.x - button0.w), 1) && near(b.y, button0.y, 1) && reach, 'the close button is where it was, and on top');
      if (end === 'tap') s = await L.step('tapped', () => L.tapAt(x, y));
      if (end === 'double tap') s = await L.step('tapped twice', () => L.doubleTap(x, y));
      if (end === 'button') s = await L.step('tapped its button', () => L.tap(CLOSE));
      if (end === 'Escape') s = await L.step('pressed Escape', () => P.key('Escape'));
      if (end === 'back') s = await L.step('swiped back from the edge', () => P.fingers([[0, 1, P.screen.h * 0.6], [40, 1, P.screen.h * 0.6], [260, 190, P.screen.h * 0.6], [330, 190, P.screen.h * 0.6]]));
      if (end === 'turn') { s = await L.step('turned', async () => { await L.face(way === 'upright' ? 'left' : 'upright'); }, { settle: 1200 }); }
      verdict(s.pic === 'shut', `${end} shuts it`); const by = s.events.find((e) => e.e === 'PICTURE CLOSES'); say(`       shut by ${by ? by.by : 'nothing'}`);
      if (end === 'turn') { const seen = await P.js((q) => { const v = document.querySelector(q).getBoundingClientRect(); return [v.y + v.height / 2, innerHeight]; }, IMG); verdict(near(seen[0], seen[1] / 2, seen[1] * 0.25), `the turned writeup shows the picture that was open (its middle at ${seen[0].toFixed(0)} of ${seen[1]})`); await L.face(way); await sleep(1000); s = await L.step('turned back', async () => {}); }
      const left = await P.js(() => ({ dialogs: document.querySelectorAll('.starlight-image-zoom-dialog').length, body: document.body.getAttribute('style') || '', header: document.querySelector('header').getAttribute('style') || '', at: location.pathname }));
      verdict(s.zoom === 1 && near(s.y, opened.y, end === 'turn' ? 90 : 1), `the writeup is as large as it was and where it was (zoom ${s.zoom}, y ${before.y} then ${s.y})`); verdict(left.dialogs === 0 && !/overflow|width/.test(left.body), `nothing is left over (${JSON.stringify(left)})`);
      if (end === 'back') verdict(left.at === new URL(url).pathname, 'the page itself did not go back');
    } catch (e) { say(`BROKE ${end}: ${e.stack.slice(0, 600)}`); verdict(false, 'the test ran to its end'); } finally { if (f) await f.stop(); }
  }
  await P.turn('upright').catch(() => {}); const { good, bad } = L.score(); say(`OPEN PICTURE ${tag} ${bad ? `${bad} of ${good + bad} FAILED` : `ALL ${good} PASSED`}`); return { good, bad };
};

// The picture asked to shut slowly, with the next finger already on its way, or twice. Each case starts on a fresh page and ends by asking whether the page is alive:
// it answers a swipe, and the picture opens again.
export const closePicture = async (P, OUT, url, tag) => {
  const L = lab(P, OUT), { say, verdict } = L, path = new URL(url).pathname; let says = '';
  const open = async () => { await L.bring(IMG); await L.corner(); return L.step('tapped the picture', () => L.tap(IMG)); };
  const CASES = {
    'a press of one second on its button': async () => { const b = await L.box(CLOSE), [x, y] = await L.screenOf(b.x + b.w / 2, b.y + b.h / 2); return L.step('pressed it', () => P.fingers([[0, x, y], [1000, x, y]])); },
    // The picture is on its way home for 300 ms, and the swipe has to begin within them. One that came too late is made again, sooner.
    'a tap, with a swipe straight after it': async (opened) => {
      const x = P.screen.w / 2, y = P.screen.h * 0.6; let from = opened.y;
      for (const gap of [70, 40, 20]) {
        const t = 60 + gap, s = await L.step(`tapped, then swiped after ${gap} ms`, () => P.fingers([[[0, x, y], [60, x, y]], [[t, x, y], [t + 30, x, y], [t + 290, x, y - 240], [t + 500, x, y - 240]]]));
        const i = s.events.findIndex((e) => e.e === 'PICTURE CLOSES'), later = s.events.slice(i + 1), down = later.find((e) => e.e === 'touch down'), moved = Math.round(s.y - from);
        if (i >= 0 && down?.pic !== 'closing' && gap > 20) { say('       the swipe came too late'); from = (await open()).y; continue; }
        // A simulator that brings the second finger too late every time has not asked the site anything.
        if (!P.back && i >= 0 && down?.pic !== 'closing') { says = 'A swipe begun while the picture shuts was not asked: the second finger came too late three times'; say(`       ${says}`); return s; }
        verdict(i >= 0 && down?.pic === 'closing', `the swipe begins while the picture shuts${down && i >= 0 ? `, ${down.t - s.events[i].t} ms into it` : ''}`); verdict(!later.some((e) => e.e === 'touch claimed'), 'the page leaves that swipe to the browser');
        // Whether Safari scrolls for a finger that came down while the page was held is Safari's own affair, so an iPhone only reports it.
        if (P.back) verdict(moved > 100, `and it scrolls the writeup (${moved} px for 240)`); else { says = `A swipe of 240 begun while the picture shut scrolled ${moved} px`; say(`       ${says}`); }
        return s;
      }
    },
    // Chrome asks the page the first time and shuts its dialog itself the second. A second Back that comes after the picture is gone leaves the page, as it should, and is made again.
    ...(P.back && { 'Back twice': async () => {
      for (let i = 0; i < 3; i++) { await P.back(2); await sleep(1100); if ((await P.js('return location.pathname')) === path) break; say('       the second Back came too late'); await L.visit(url); await open(); }
      return L.step('pressed Back twice', async () => {}, { settle: 0 });
    } }),
  };
  for (const [name, close] of Object.entries(CASES)) {
    L.tagged(`${tag} upright, shut by ${name}: `);
    try {
      await L.face('upright'); await L.visit(url); const opened = await open(); if (!verdict(opened.pic === 'open', 'a tap opens the picture')) continue;
      const s = await close(opened); verdict(s.pic === 'shut', `${name} shuts it`);
      const left = await P.js(() => ({ dialogs: document.querySelectorAll('.starlight-image-zoom-dialog').length, hidden: document.querySelectorAll('.starlight-image-zoom-source').length, body: document.body.getAttribute('style') || '' }));
      verdict(left.dialogs === 0 && left.hidden === 0 && !/overflow|width/.test(left.body), `nothing is left over (${JSON.stringify(left)})`);
      // Chrome for Android can be deaf to the first gesture after a tap on a box with `touch-action: none`, on any bare page too, so an unheard swipe is made once more.
      let y = (await L.step('swiped once more', () => L.hand(160), { settle: 0 })).y; if (P.back && near(y, s.y, 1)) { say('       unheard: made again'); await sleep(2500); y = (await L.step('swiped again', () => L.hand(160), { settle: 0 })).y; }
      if (!verdict(near(y - s.y, 160, 60), `the page answers the next swipe (${Math.round(y - s.y)} px for 160)`)) continue;
      verdict((await open()).pic === 'open', 'and the picture opens again');
    } catch (e) { say(`BROKE ${name}: ${e.stack.slice(0, 600)}`); verdict(false, 'the test ran to its end'); }
  }
  const { good, bad } = L.score(); say(`CLOSING ${tag} ${bad ? `${bad} of ${good + bad} FAILED` : `ALL ${good} PASSED`}`); return { good, bad, says };
};
