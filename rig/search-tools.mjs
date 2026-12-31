// What every test of the search uses, on either phone: a page made ready at some place, the magnifier tapped, and an account of where the field came to lie, what the page did in
// every frame on the way, and whether the keyboard really stands. Places are read three ways that have to agree: the page's own count, the phone's own (its accessibility tree), and a photograph.
import { appendFileSync, readFileSync } from 'node:fs';
import { lab, sleep } from './steps.mjs';

export const OPEN = 'site-search button[data-open-modal]', FIELD = 'site-search dialog input', CANCEL = 'site-search button[data-close-modal]', CLEAR = '.pagefind-ui__search-clear', RESULT = '.pagefind-ui__result-link';
const PROBE = readFileSync('rig/search.js', 'utf8'), round = (n) => Math.round(n * 10) / 10;

export const tools = (P, OUT) => {
  const L = lab(P, OUT), { say } = L; let corner = null;
  const read = () => P.js('return __search.read()');
  const take = async (label) => { const l = await P.js('return __search.take()'); for (const e of l) appendFileSync(`${OUT}/search.jsonl`, JSON.stringify({ step: label, ...e }) + '\n'); return l; };
  // Until nothing has moved for most of a second: a swamped phone brings its keyboard late.
  const rest = async (ms = 15000) => { let last = '', since = Date.now(); const t = Date.now(); while (Date.now() - t < ms) { const now = JSON.stringify(await read()); if (now !== last) { last = now; since = Date.now(); } else if (Date.now() - since > 900) break; await sleep(200); } return read(); };
  // The field's place on the screen as the page counts it, from the page's corner and from the screen's own top.
  const place = (s) => (s.field ? { inPage: round(s.field[1] - s.corner), onScreen: round(corner.y + s.field[1] - s.corner) } : null);
  const line = (s) => `scrollY ${s.scrollY}, page ${s.pageTop}, visual ${s.height} high and ${s.offsetTop} below the layout's top, window ${s.inner}, field ${s.field ? s.field.join(' ') : '-'}, focus on ${s.active}`;
  // The story of a step, in the order it happened. Frames in which only the bar or the keyboard moved are left out.
  const story = (l) => { let y = null; for (const e of l) { if (/^touch/.test(e.e) || (e.e === 'frame' && y === `${e.pageTop} ${e.scrollY} ${e.field && e.field[1]}`)) continue; y = `${e.pageTop} ${e.scrollY} ${e.field && e.field[1]}`; say(`       ${String(e.t).padStart(6)}ms ${e.e}${e.on ? ' ' + e.on : ''}${e.related ? ' (' + e.related + ')' : ''}${e.options ? ' ' + e.options : ''}${e.key ? ' ' + e.key : ''} | scrollY ${e.scrollY} page ${e.pageTop} offset ${e.offsetTop} height ${e.height} zoom ${e.scale} | field ${e.field ? e.field[1] : '-'}`); } };

  // A page at some place: `y` is a number or 'end', `bar` large or small, `theme` dark or light.
  const ready = async (url, { y = 0, bar = 'large', theme = null } = {}) => {
    const top = await L.visit(url); await P.js(`return (${PROBE})`); for (let i = 0; i < 60 && !(await P.js((q) => Boolean(document.querySelector(q)), FIELD)); i++) await sleep(300);
    if (theme) await P.js((t) => { document.documentElement.dataset.theme = t; }, theme);
    const large = Number(top.win.split('x')[1]), go = (to, less) => P.js((t, l) => scrollTo({ top: t === 'end' ? document.documentElement.scrollHeight - innerHeight - l : t, behavior: 'instant' }), to, less);
    // At its very end a page lets no finger shrink the bar, so that is done a little above it.
    await go(y, bar === 'small' ? 700 : 0); await sleep(900); if (bar === 'small') { await L.bar('small', large); if (y === 'end') { await go(y, 0); await sleep(900); } }
    if (P.tidy) await P.tidy(say); L.forget(); corner = await L.corner(); await rest(4000); await take('getting ready'); const s = await read(); corner = { ...corner, hidden: Math.max(0, s.inner - large) }; return { ...s, large };
  };
  // A page the reader has pinched, with the bar's magnifier on the screen as they need it to tap it.
  const pinched = async (url, { y = 0 } = {}) => {
    await ready(url, { y }); await L.step('pinched', () => L.pinch(260, 420, 80, 220, { hold: 250 }), { settle: 1900, photo: false });
    for (let i = 0; i < 5; i++) { await L.told(); const b = await L.box(OPEN), s = await L.state(), [ex, ey] = s.eye, [w, h] = s.vis.split(' at ')[0].split('x').map(Number); if (b.x >= ex && b.x + b.w <= ex + w && b.y >= ey && b.y + b.h <= ey + h) break; await L.step('moved', () => L.drag(300, 300, 90, 630, 300, 150), { settle: 1500, photo: false }); }
    corner = await L.corner(); await L.told(); await sleep(P.back ? 1500 : 300); await take('pinched'); return L.state();
  };
  const waitKeys = async (up = true, ms = 15000) => { const t = Date.now(); let k = await P.keyboard(); while (Boolean(k) !== up && Date.now() - t < ms) { await sleep(400); k = await P.keyboard(); } return k; };
  // The farthest the page went from where it was, over every frame and event since.
  const strayed = (l, from) => round(l.reduce((m, e) => Math.max(m, Math.abs(e.pageTop - from.pageTop), Math.abs(e.scrollY - from.scrollY)), 0));
  // (The phone's own account can be late, so one that does not agree is asked for again.)
  const native = async (y) => { let r = null; for (let i = 0; i < 4; i++) { r = await P.seen('field').catch(() => null); if (y === undefined || (r && Math.abs(r.y - y) <= 2.5)) break; await sleep(1200); } return r; };
  // What came of a tap once the keyboard stands and nothing moves any more. Chrome for Android always brings its bar back with the keyboard, so there the page's corner comes down by the part of
  // the bar that was away. (Android's own tree would say, but on a phone that has been up for an hour it leaves the page out.)
  const came = async (label, before, photo) => {
    const keys = await waitKeys(), s = await rest(); if (P.back) await sleep(1500); if (P.back && corner.hidden) corner = { ...corner, y: corner.y + corner.hidden, hidden: 0 }; const l = await take(label), n = await native(place(s)?.onScreen); if (photo) await L.shot(label);
    return { before, s, l, keys, at: place(s), native: n && { x: round(n.x), y: round(n.y), w: round(n.width), h: round(n.height) }, moved: strayed(l, before), shift: round(s.pageTop - before.pageTop) };
  };
  const open = async (label = 'open', { photo = true } = {}) => { const before = await read(); await L.tap(OPEN); return came(label, before, photo); };
  // Taps inside the open search. The page's corner was asked for before it opened, because asking takes a finger, and one on the open search would do something there.
  const tapAt = async (x, y) => { const s = await read(); await L.tapAt(corner.x + x, corner.y + y - s.corner); };
  const tap = async (sel) => { const b = await L.box(sel); if (!b) throw new Error('nothing there: ' + sel); await tapAt(b.x + b.w / 2, b.y + b.h / 2); };
  // Where the i-th letter of the field's words begins, by the measure of the field's own font.
  const letter = (i) => P.js((q, k) => { const f = document.querySelector(q), c = getComputedStyle(f), x = document.createElement('canvas').getContext('2d'), b = f.getBoundingClientRect(); x.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; return [b.x + parseFloat(c.borderLeftWidth) + parseFloat(c.paddingLeft) + x.measureText(f.value.slice(0, k)).width, b.y + b.height / 2]; }, FIELD, i);
  // The field tapped just after its i-th letter began, and what came of that.
  const again = async (i, label, { photo = false } = {}) => { const before = await read(), [x, y] = await letter(i); await tapAt(x + 2, y); return { ...(await came(label, before, photo)), ...(await words()) }; };
  const words = () => P.js((q) => { const f = document.querySelector(q); return { value: f.value, from: f.selectionStart, to: f.selectionEnd, focused: document.activeElement === f, results: document.querySelectorAll('.pagefind-ui__result').length }; }, FIELD);
  // The keyboard put away, the search still open, as a reader does it: with the tick, or with a tap under the field where iOS 26 shows no tick, or with Android's Back.
  const away = async () => {
    const b = P.back ? null : await P.seen('Done'); let how = 'Back'; if (P.back) await P.back(); else if (b) { how = 'the tick'; await L.tapAt(b.x + b.width / 2, b.y + b.height / 2); } else { how = 'a tap under the field'; const f = (await read()).field; await tapAt(f[0] + f[2] / 2, f[1] + f[3] + 14); }
    const k = await waitKeys(false, 8000), s = await rest(); await take('put away'); const w = await words(); say(`       put away with ${how}: keyboard ${Boolean(k)}, open ${s.open}, focused ${w.focused}, page ${s.pageTop}`); return { gone: !k, s };
  };
  // Cancel, tapped where the page counts it, so a finger proves the count. Where that is above the page's own part of the screen (a tap on the status bar takes any page to its top), or nothing
  // answers, the search is shut by script and `reach` says so.
  const cancel = async () => {
    const b = await L.box(CANCEL), y = b ? corner.y + b.y + b.h / 2 - (await read()).corner : -1; if (y > corner.y) { await L.tapAt(corner.x + b.x + b.w / 2, y); await sleep(700); } const reach = y > corner.y && !(await read()).open;
    if (!reach) await P.js(() => document.querySelector('site-search dialog').close()); await waitKeys(false); const s = await rest(); await take('cancel'); return { ...s, reach };
  };
  return { L, tapAt, tap, letter, again, words, read, take, rest, place, line, story, ready, pinched, waitKeys, strayed, native, open, came, away, cancel, corner: () => corner };
};
export { sleep };
