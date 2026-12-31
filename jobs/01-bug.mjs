// The search on dev as it is, nothing put in but the two recorders: opened from the top of a writeup, from about 400px and from about 1500px down. For each a photograph, with scrollY, the
// visual viewport and the field's rectangle, before, while open and after. The on-screen keyboard has to be up, or the reading says nothing.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import P from '../rig/phone.mjs';
import { lab, sleep } from '../rig/steps.mjs';
const OUT = process.env.OUT, L = lab(P, OUT), { say } = L, PAGE = 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/', PROBE = readFileSync('rig/search.js', 'utf8');
const OPEN = 'site-search button[data-open-modal]', FIELD = 'site-search dialog input';

const read = () => P.js('return __search.read()');
const line = (s) => `scrollY ${s.scrollY}, visual ${s.height} high, ${s.offsetTop} below the layout's top (page ${s.pageTop}), window ${s.inner}, field ${s.field && s.field.join(' ')}, dialog ${s.dialog && s.dialog.join(' ')}, corner ${s.corner}, focus on ${s.active}`;
const took = async (label) => { const l = await P.js('return __search.take()'); for (const e of l) appendFileSync(`${OUT}/search.jsonl`, JSON.stringify({ step: label, ...e }) + '\n'); return l; };
// The story of one opening, in the order it happened, without the frames in which only the bar moved.
const story = (l) => { for (const e of l) if (e.e !== 'touchstart' && e.e !== 'touchend') say(`       ${String(e.t).padStart(6)}ms ${e.e}${e.on ? ' ' + e.on : ''}${e.related ? ' (' + e.related + ')' : ''}${e.options ? ' ' + e.options : ''} | scrollY ${e.scrollY} page ${e.pageTop} offset ${e.offsetTop} height ${e.height} | field ${e.field ? e.field[1] : '-'} dialog ${e.dialog ? e.dialog[1] : '-'}`); };

const one = async (name, y, { tell = true } = {}) => {
  L.tagged(`${name}: `);
  await L.visit(PAGE); say('probe ' + await P.js(`return (${PROBE})`)); for (let i = 0; i < 40 && !(await P.js((q) => Boolean(document.querySelector(q)), FIELD)); i++) await sleep(300);
  await P.js((to) => scrollTo({ top: to, behavior: 'instant' }), y); await sleep(900); L.forget(); const z = await L.corner(); await took('aiming');
  const before = await read(); say(`BEFORE ${line(before)}`);
  const b = await L.box(OPEN), [x, yy] = await L.screenOf(b.x + b.w / 2, b.y + b.h / 2); await L.tapAt(x, yy); await sleep(3800);
  const open = await read(); say(`OPEN   ${line(open)}`); await L.shot('open'); const l = await took('opening'); if (tell) story(l);
  const keys = await P.keyboard(); say(`KEYBOARD ${JSON.stringify(keys)}`); const native = await P.fieldOnScreen?.().catch((e) => e.message.slice(0, 80)); say(`THE PHONE SAYS the field is at ${JSON.stringify(native)}, the page's corner at ${z.x.toFixed(0)},${z.y.toFixed(0)}`);
  const top = open.field ? open.field[1] - open.corner : null; say(`RESULT ${JSON.stringify({ name, before: before.scrollY, open: open.scrollY, pageTop: open.pageTop, offsetTop: open.offsetTop, height: open.height, field: open.field, fromTheTop: top, moved: Math.round((open.pageTop - before.pageTop) * 10) / 10 })}`);
  await P.js(() => document.querySelector('site-search dialog').close()); await sleep(1800); const after = await read(); say(`AFTER  ${line(after)}`); story(await took('closing')); return { before, open, after };
};

if (P.adb) P.adb('shell', 'settings', 'put', 'secure', 'show_ime_with_hard_keyboard', '1');
await P.start(say); say(P.name);
try { await one('from the top', 0); writeFileSync(`${OUT}/keys.txt`, String(await P.source().catch((e) => e.message)).slice(0, 600000)); } catch (e) { say(`BROKE: ${e.stack.slice(0, 500)}`); await L.shot('broke'); }
for (const [name, y] of [['from 400', 400], ['from 1500', 1500]]) try { await one(name, y); } catch (e) { say(`BROKE: ${e.stack.slice(0, 500)}`); await L.shot('broke'); }
process.exit();
