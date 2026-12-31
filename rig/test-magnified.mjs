// A picture opened from a page the reader has pinched first. It passes when it opens over the part on the screen, it and its button as large and in the same place as on a
// page at its own size; when two fingers enlarge it alone and one moves it; and when the page then has the zoom and the place it had, whichever way the picture was shut.
// After a turn the writeup has to show that picture again. Every size here is in points of the screen. After the pinch one finger moves the page: that is what makes a
// browser's bar small on a magnified page, and in Safari the part on the screen is then taller than the page's own 100dvh.
import { readFileSync } from 'node:fs';
import { lab, sleep } from './steps.mjs';
import { judge, looks } from './test-open-picture.mjs';

const IMG = 'starlight-image-zoom-zoomable img', PIC = '.starlight-image-zoom-dialog .starlight-image-zoom-image', CLOSE = '.starlight-image-zoom-dialog .starlight-image-zoom-control', FOLLOW = readFileSync('rig/follow.js', 'utf8');
const near = (a, b, by) => Math.abs(a - b) <= by, same = (a, b, by) => Boolean(a && b) && ['x', 'y', 'w', 'h'].every((k) => near(a[k], b[k], by)), at = (b) => (b ? `${b.w.toFixed(0)}x${b.h.toFixed(0)} at ${b.x.toFixed(0)},${b.y.toFixed(0)}` : 'nowhere');
// How large the part on the screen is, in points.
const screen = (s) => s.vis.split(' at ')[0].split('x').map((n) => Number(n) * s.zoom);

export const magnified = async (P, OUT, url, tag, { ways = ['upright'], ends = ['tap', 'button', 'Escape', 'back', 'turn', 'double tap'], film = false } = {}) => {
  const L = lab(P, OUT), { say, verdict } = L;
  const measured = {};
  for (const way of ways) for (const end of ends) {
    if (end === 'back' && !P.back) continue;
    L.tagged(`${tag} ${way}, the page magnified, shut by ${end}: `); let f = null; const flat = way !== 'upright';
    try {
      await L.face(way);
      // The measure, once for each way up: the same picture, on the page at its own size. The page is loaded afresh after it, because Chrome for Android can be deaf to
      // a gesture for about a second after a tap on a box with `touch-action: none`, which the open picture is, and any bare page shows the same.
      if (!measured[way]) { await L.visit(url); await L.bring(IMG, 0.5); await L.corner(); const first = await L.step('opened on the page at its own size', () => L.tap(IMG), { photo: false }); if (!verdict(first.pic === 'open', 'a tap opens the picture')) continue; measured[way] = { pic: await L.seen(PIC), button: await L.seen(CLOSE), high: screen(first)[1] }; }
      const own = measured[way]; await L.visit(url); await P.js(`return (${FOLLOW})`); if (film) f = await L.film('film'); await L.bring(IMG, 0.5); await L.corner();
      const b = await L.box(IMG), [px, py] = await L.screenOf(b.x + b.w * 0.28, b.y + b.h * 0.3), k = flat ? 0.5 : 1; await L.step('pinched the writeup, off the picture\'s middle', () => L.pinch(px, py, 80, 240, { angle: flat ? 0 : 90, hold: 250 }), { settle: 1900, photo: false });
      await L.step('moved the page under one finger', () => L.drag(px + 30, py + 60 * k, px - 20, py - 40 * k, 350, 250), { settle: 1500, photo: false });
      // Asked again where the page's corner is, a finger slides, and that moves a magnified page too. So it is asked before the page's place is read.
      // With the button the tap comes before the browser has told the page where the finger left it, as a reader's can on a slow phone. Then the place before is not known.
      const c = await L.corner(), known = end !== 'button' || !P.back; if (known) await L.told(); let before = await L.step('ready', async () => {}, { settle: 700 });
      if (!verdict(before.pic === 'shut' && before.zoom > 1.5, `the page is magnified, ${before.zoom} times`)) continue; await P.js('return __follow.take()');
      const spot = await P.js((q) => __rec.bare(document.querySelector(q)), IMG); if (!spot) throw new Error('no part of the picture is on the screen'); const [tx, ty] = await L.screenOf(...spot);
      const o = await L.step('tapped the picture', async () => { await L.tapAt(tx, ty); await sleep(900); await L.landed(); }, { settle: 600 }); if (!verdict(o.pic === 'open', 'a tap opens the picture there too')) continue;
      const pic = await L.seen(PIC), button = await L.seen(CLOSE), [, high] = screen(o), want = { ...own.pic, y: own.pic.y + (high - own.high) / 2 };
      verdict(same(pic, want, 2.5), `the picture is as large and where it is on a page at its own size (${at(pic)}, there ${at(want)})`); verdict(same(button, own.button, 2.5), `so is its button (${at(button)}, there ${at(own.button)})`);
      if (known) verdict(o.zoom === before.zoom && near(o.x, before.x, 1) && near(o.y, before.y, 1), `the page has not moved as it opened (${before.zoom} times at ${before.x},${before.y}, then ${o.zoom} at ${o.x},${o.y})`); else { say(`       at the tap the page was told ${before.zoom} times at ${before.x},${before.y}, and later ${o.zoom} at ${o.x},${o.y}`); before = o; }
      const l = await P.js(looks); verdict(!l.ring && !l.caption, `no ring, no caption (${JSON.stringify(l)})`);
      // Two fingers off the picture's middle, then one: the picture alone follows them.
      const x = c.x + pic.x + pic.w * 0.36, y = c.y + pic.y + pic.h * 0.42, r = flat ? 0.8 : 1; let s = await L.step('pinched the picture open', async () => { await L.pinch(x, y, 90 * r, 230 * r, { angle: flat ? 0 : 90, hold: 200 }); await L.landed(); }), j = judge(await P.js('return __follow.take()'), pic.w), big = await L.seen(PIC); say(`       ${JSON.stringify(j)}`);
      const two = j.filter((g) => g.fingers === 2 && g.to > 1.3); // Frame by frame where the phone drew enough of them, and in the end always: the spot that was between the fingers still is.
      verdict(s.pic === 'open' && near(big ? big.w / pic.w : 0, 230 / 90, 0.12) && near(big.x + big.w * 0.36, pic.x + pic.w * 0.36, 4) && near(big.y + big.h * 0.42, pic.y + pic.h * 0.42, 4) && s.zoom === before.zoom && two.every((g) => g.strays <= 4 && g.sizeOff <= 2 && g.still && g.zoom === before.zoom), `two fingers enlarge the picture alone, ${(big ? big.w / pic.w : 0).toFixed(2)} times for ${(230 / 90).toFixed(2)}, and it stays under them`);
      s = await L.step('dragged it', async () => { await L.drag(x + 60, y + 30, x - 30, y - 40, 420, 250); await L.landed(); }, { photo: false }); const moved = await L.seen(PIC); j = judge(await P.js('return __follow.take()'), pic.w).filter((g) => g.fingers === 1 && g.travel > 20); say(`       ${JSON.stringify(j)}`); verdict(s.pic === 'open' && near(moved.x - big.x, -90, 4) && near(moved.y - big.y, -70, 4) && s.zoom === before.zoom && j.every((g) => g.strays <= 4 && g.still && g.zoom === before.zoom), `one finger moves it, and nothing else (${(moved.x - big.x).toFixed(0)},${(moved.y - big.y).toFixed(0)} for -90,-70)`);
      if (end === 'tap') s = await L.step('tapped', () => L.tapAt(x, y));
      if (end === 'double tap') s = await L.step('tapped twice', () => L.doubleTap(x, y));
      if (end === 'button') s = await L.step('tapped its button', () => L.tap(CLOSE));
      if (end === 'Escape') s = await L.step('pressed Escape', () => P.key('Escape'));
      if (end === 'back') s = await L.step('pressed Back', () => P.back());
      if (end === 'turn') s = await L.step('turned', () => L.face(flat ? 'upright' : 'left'), { settle: 1500 });
      if (s.pic !== 'shut') { await L.landed(); s = await L.step('and landed', async () => {}, { settle: 300, photo: false }); } verdict(s.pic === 'shut', `${end} shuts it`);
      const left = await P.js(() => ({ dialogs: document.querySelectorAll('.starlight-image-zoom-dialog').length, hidden: document.querySelectorAll('.starlight-image-zoom-source').length, body: document.body.getAttribute('style') || '', root: document.documentElement.getAttribute('style') || '', at: location.pathname }));
      verdict(left.dialogs === 0 && left.hidden === 0 && !/overflow|width/.test(left.body) && !/padding/.test(left.root), `nothing is left over (${JSON.stringify(left)})`); if (end === 'back') verdict(left.at === new URL(url).pathname, 'the page itself did not go back');
      if (end === 'turn') { const p = await L.seen(IMG), [w, h] = screen(s), mx = p.x + p.w / 2, my = p.y + p.h / 2; verdict(mx > 0 && mx < w && my > 0 && my < h, `the turned writeup shows the picture that was open (its middle at ${mx.toFixed(0)},${my.toFixed(0)} of ${w.toFixed(0)}x${h.toFixed(0)}, the page ${s.zoom} times)`); await L.face(way); }
      else verdict(s.zoom === before.zoom && near(s.x, before.x, 1) && near(s.y, before.y, 1), `the page has the zoom and the place it had (${before.zoom} times at ${before.x},${before.y}, then ${s.zoom} at ${s.x},${s.y})`);
    } catch (e) { say(`BROKE ${end}: ${e.stack.slice(0, 600)}`); verdict(false, 'the test ran to its end'); } finally { if (f) await f.stop(); }
  }
  await P.turn('upright').catch(() => {}); const { good, bad } = L.score(); say(`MAGNIFIED ${tag} ${bad ? `${bad} of ${good + bad} FAILED` : `ALL ${good} PASSED`}`); return { good, bad };
};
