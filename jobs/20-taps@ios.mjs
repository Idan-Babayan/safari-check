// About's bar under a finger: each control in its middle and near its top, where the edge lies over it, in both themes on dev, and on production, which has no edge. Then a link of each page scrolled
// up until it lies under the edge, and tapped there, because Home's own bar holds no link.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { sleep, strip } from '../rig/strip.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT), { L } = T, { say } = L; await P.turn('upright');
const where = () => P.js(() => ({ path: location.pathname, hash: location.hash, theme: document.documentElement.dataset.theme ?? null, stored: localStorage.getItem('starlight-theme'), pressed: document.getElementById('themeToggle')?.getAttribute('aria-pressed') ?? null, y: Math.round(scrollY) })).catch(() => null);
const other = { dark: 'light', light: 'dark' }, sum = [];
const CONTROLS = {
  'the theme button': ['#themeToggle', (w, t) => w.path === '/about/' && !w.hash && w.theme === other[t] && w.stored === other[t] && w.pressed === String(other[t] === 'light')],
  Writeups: ['.hud-nav a[href="/hackthebox/"]', (w) => w.path === '/hackthebox/'],
  Contact: ['.hud-nav a[href="#contact"]', (w) => w.path === '/about/' && w.hash === '#contact' && w.y > 1000],
  'the name': ['.hud-home', (w) => w.path === '/'],
};
// The tap, and the page's answer for as long as a slow Mac needs to give it.
const tapped = async (x, y, good) => { await L.events('before the tap'); await L.tapAt(x, y); let w = null; for (let i = 0; i < 40; i++) { await sleep(500); w = await where(); if (w && good(w)) return [true, w]; } return [false, w]; };
const told = (name, ok, w) => { sum.push(`${ok ? 'lands' : 'DOES NOT LAND'}: ${name}`); L.verdict(ok, `${name} -> ${JSON.stringify(w)}`); };

const bar = async (site, theme, spots) => {
  for (const [what, [sel, good]] of Object.entries(CONTROLS)) for (const spot of spots) await T.safely(`${site} ${theme} ${what} ${spot}`, async () => {
    await T.visit(site, 'about', theme); await sleep(500); if (P.tidy) await P.tidy(); L.forget(); const z = await L.corner(), b = await L.box(sel), [x, y] = await L.screenOf(b.x + b.w / 2, spot === 'middle' ? b.y + b.h / 2 : b.y + 2), down = Math.round(y) - z.y;
    const under = await P.js((a, c) => { const e = document.elementFromPoint(a, c), g = document.querySelector('.edge')?.getBoundingClientRect(); return { meets: e && `${e.localName}.${e.className?.baseVal ?? e.className}#${e.id}`, edge: g ? `0 to ${g.bottom}` : 'none' }; }, b.x + b.w / 2, down);
    const [ok, w] = await tapped(x, y, (q) => good(q, theme)); told(`${site}, ${theme}, ${what}, ${spot} (${down.toFixed(1)}px down, its box ${b.y} to ${b.y + b.h}, the edge ${under.edge}, the page finds ${under.meets})`, ok, w);
  });
};
const link = (site, page, theme, sel, to) => T.safely(`${site} ${page} ${theme} a link under the edge`, async () => {
  await T.visit(site, page, theme); await sleep(500); if (P.tidy) await P.tidy(); L.forget(); await L.corner();
  await P.js((q) => { const b = document.querySelector(q).getBoundingClientRect(); scrollTo({ top: scrollY + b.y + 12, behavior: 'instant' }); }, sel); await sleep(1200); L.forget(); const z = await L.corner(), b = await L.box(sel), [x, y] = await L.screenOf(b.x + b.w / 2, 8);
  await L.shot(`${site}-${page}-${theme}-link-under-the-edge`); const [ok, w] = await tapped(x, y, (q) => q.path === to); told(`${site}, ${page}, ${theme}, a link scrolled under the edge (${(Math.round(y) - z.y).toFixed(1)}px down, its box ${b.y} to ${b.y + b.h})`, ok, w);
});

await bar('dev', 'dark', ['top', 'middle']); await link('dev', 'home', 'dark', 'a.btn-primary[href="/hackthebox/"]', '/hackthebox/'); await bar('dev', 'light', ['top', 'middle']);
for (const theme of ['light', 'dark']) await link('dev', 'about', theme, 'main a[href="/picoctf/"]', '/picoctf/');
await bar('main', 'dark', ['top']); await link('main', 'home', 'dark', 'a.btn-primary[href="/hackthebox/"]', '/hackthebox/');
for (const s of sum) say(`RESULT ${s}`); const { good, bad } = L.score(); say(`RESULT ${P.name}: ${good} passed, ${bad} failed`); process.exit();
