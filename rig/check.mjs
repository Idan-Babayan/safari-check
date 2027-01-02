// The whole check on one phone, on the site as it is deployed: the phone menu, the picture a reader opens, what a long press on a picture brings, the search, the 404, and a landing's cards. Nothing is
// put into the site but recorders, which only listen. The summary comes last in the log, on the lines that start with #####, and in the run's own page.
// PHONE says which phone, PARTS which tests, SITE which site (the dev preview unless it says otherwise).
import { appendFileSync, mkdirSync } from 'node:fs';
import P from './phone.mjs';
import { menu } from './test-menu.mjs';
import { closePicture, openPicture } from './test-open-picture.mjs';
import { magnified } from './test-magnified.mjs';
import { press } from './test-press.mjs';
import { busy } from './test-busy.mjs';
import { search } from './test-search.mjs';
import { notFound } from './test-404.mjs';
import { landings } from './test-landings.mjs';

const OUT = process.env.OUT ?? 'results', SITE = new URL(process.env.SITE || 'https://dev.idanlab.pages.dev').origin, PARTS = (process.env.PARTS || 'menu picture press search 404 landings').trim().split(/\s+/);
// A writeup with pictures, and a page whose menu is long and whose foot has a link to tap.
const WRITEUP = `${SITE}/hackthebox/easy/busqueda/`, LEVEL = `${SITE}/overthewire/bandit/12-13/`, tag = new URL(SITE).host.split('.')[0];
const dir = (n) => { mkdirSync(`${OUT}/${n}`, { recursive: true }); return `${OUT}/${n}`; };
const TESTS = {
  menu: () => menu(P, dir('menu'), LEVEL, { film: false }),
  picture: async () => {
    // An iPhone has no back gesture for an open picture, and its simulator takes no Escape from here.
    const a = await openPicture(P, dir('picture'), WRITEUP, tag, { film: false, ends: P.back ? undefined : ['tap', 'button', 'turn', 'double tap'] });
    const b = await openPicture(P, dir('picture'), WRITEUP, tag, { film: false, ways: ['left', 'right'], ends: ['tap', 'button', 'turn'] });
    const c = await closePicture(P, dir('picture'), WRITEUP, tag);
    const d = await magnified(P, dir('picture'), WRITEUP, tag, { ends: P.back ? undefined : ['tap', 'button', 'turn', 'double tap'] });
    const e = await magnified(P, dir('picture'), WRITEUP, tag, { ways: ['left'], ends: ['tap', 'button', 'turn'] });
    const all = [a, b, c, d, e]; return { good: all.reduce((s, r) => s + r.good, 0), bad: all.reduce((s, r) => s + r.bad, 0), says: c.says };
  },
  // The simulator's Safari shows its menu for a link and never for a picture, on a bare page either, so an iPhone is not asked.
  press: () => (P.back ? press(P, dir('press'), { [tag]: WRITEUP }) : { good: 0, bad: 0, says: 'Not asked: no picture brings a menu on this simulator' }),
  search: () => search(P, dir('search'), WRITEUP),
  // It types on the phone's own keyboard, so only a phone that says where its keys are is asked. The iPhones' wait for a Mac that holds a booted one (actions/runner-images 15553).
  404: () => (P.keys ? notFound(P, dir('404'), SITE) : { good: 0, bad: 0, says: 'Not asked yet: its iPhone half waits for GitHub\'s Macs (actions/runner-images 15553)' }),
  landings: () => landings(P, dir('landings'), SITE),
  busy: () => busy(P, dir('busy'), WRITEUP, tag),
};
const NAMES = { menu: 'the phone menu', picture: 'the open picture', press: 'a long press', search: 'the search', 404: 'the 404', landings: "a landing's cards", busy: 'a page kept busy' };

const t0 = Date.now(), lines = []; let bad = 0;
const minutes = (t) => `${((Date.now() - t) / 60000).toFixed(1)} min`, note = (s) => { lines.push(s); console.log(`##### ${s}`); };
for (const p of PARTS) if (!TESTS[p]) throw new Error(`no test called ${p}: ${Object.keys(TESTS).join(', ')}`);
await P.start(); note(`${P.name}, on ${SITE}, ready after ${minutes(t0)}`);
for (const p of PARTS) {
  const t = Date.now();
  try { const r = await TESTS[p](); bad += r.bad; note(`${NAMES[p]}: ${r.good} passed, ${r.bad} failed${r.says ? `. ${r.says}` : ''} (${minutes(t)})`); }
  catch (e) { bad++; note(`${NAMES[p]} BROKE: ${e.message.slice(0, 200)}`); }
}
note(`over after ${minutes(t0)}`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.map((l) => `- ${l}`).join('\n') + '\n');
await P.end(); process.exit(bad ? 1 : 0);
