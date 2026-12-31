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
    const large = Number(top.win.split('x')[1]); await P.js((to) => scrollTo({ top: to === 'end' ? 1e7 : to, behavior: 'instant' }), y); await sleep(900);
    if (bar === 'small') { await L.bar('small', large); if (y === 'end') { await P.js(() => scrollTo({ top: 1e7, behavior: 'instant' })); await sleep(700); } }
    L.forget(); corner = await L.corner(); await rest(4000); await take('getting ready'); return { ...(await read()), large };
  };
  const waitKeys = async (up = true, ms = 15000) => { const t = Date.now(); let k = await P.keyboard(); while (Boolean(k) !== up && Date.now() - t < ms) { await sleep(400); k = await P.keyboard(); } return k; };
  // The farthest the page went from where it was, over every frame and event since.
  const strayed = (l, from) => l.reduce((m, e) => Math.max(m, Math.abs(e.pageTop - from.pageTop), Math.abs(e.scrollY - from.scrollY)), 0);
  const native = async () => (P.seen ? await P.seen('field').catch(() => null) : null);
  // The magnifier tapped, and what came of it once the keyboard stands and nothing moves any more.
  const open = async (label = 'open', { photo = true } = {}) => {
    const before = await read(); await L.tap(OPEN); const keys = await waitKeys(), s = await rest(); if (P.back) await sleep(1500); const l = await take(label), n = await native(); if (photo) await L.shot(label);
    return { before, s, l, keys, at: place(s), native: n, moved: round(strayed(l, before)), shift: round(s.pageTop - before.pageTop) };
  };
  // Taps inside the open search. The page's corner was asked for before it opened, because asking takes a finger, and one on the open search would do something there.
  const tapAt = async (x, y) => { const s = await read(); await L.tapAt(corner.x + x, corner.y + y - s.corner); };
  const tap = async (sel) => { const b = await L.box(sel); if (!b) throw new Error('nothing there: ' + sel); await tapAt(b.x + b.w / 2, b.y + b.h / 2); };
  // Where the i-th letter of the field's words begins, by the measure of the field's own font.
  const letter = (i) => P.js((q, k) => { const f = document.querySelector(q), c = getComputedStyle(f), x = document.createElement('canvas').getContext('2d'), b = f.getBoundingClientRect(); x.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; return [b.x + parseFloat(c.borderLeftWidth) + parseFloat(c.paddingLeft) + x.measureText(f.value.slice(0, k)).width, b.y + b.height / 2]; }, FIELD, i);
  const words = () => P.js((q) => { const f = document.querySelector(q); return { value: f.value, from: f.selectionStart, to: f.selectionEnd, focused: document.activeElement === f, results: document.querySelectorAll('.pagefind-ui__result').length }; }, FIELD);
  return { L, tapAt, tap, letter, words, read, take, rest, place, line, story, ready, waitKeys, strayed, native, open, corner: () => corner };
};
export { sleep };
