// The bar of About under a finger, in the middle of each control and at its very top, where the change lies over it: dev beside the change. And the skip link, focused, over the top of the screen.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { NEW, builds, sleep, strip } from '../rig/strip.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT, await builds(P, ['dev', NEW])), { L } = T, { say } = L; await P.turn('upright');
const where = () => P.js(() => `${location.pathname}${location.hash} ${document.documentElement.dataset.theme}`), sum = {};
for (const site of ['dev', NEW]) for (const [what, sel] of [['the theme button', '#themeToggle'], ['Writeups', '.hud-nav a[href="/hackthebox/"]'], ['Contact', '.hud-nav a[href="#contact"]'], ['the name', '.hud-home']]) for (const spot of ['middle', 'top']) try {
  await T.visit(site, 'about', 'dark'); await sleep(500); await P.tidy(); L.forget(); const z = await L.corner(), b = await L.box(sel), [x, y] = await L.screenOf(b.x + b.w / 2, spot === 'middle' ? b.y + b.h / 2 : b.y + 2), before = await where(); await L.events('before the tap'); await L.tapAt(x, y); await sleep(1500);
  const after = await where(), scrolled = await P.js(() => Math.round(scrollY)); (sum[`${what}, ${spot}`] ??= {})[site] = `${after}${scrolled ? ' scrolled' : ''}`; say(`${site} ${what}, ${spot}: the box ${b.y} to ${b.y + b.h}, tapped ${Math.round(y - z.y)}px down the page: ${before} -> ${after}${scrolled ? `, scrolled ${scrolled}` : ''}`); L.verdict(after !== before, `${site}: ${what} answers a tap at its ${spot}`);
} catch (e) { say(`BROKE ${site} ${what} ${spot}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
for (const [k, v] of Object.entries(sum)) say(`RESULT ${k}: dev ${v.dev} | ${NEW} ${v[NEW]}`);
for (const site of ['dev', NEW]) for (const [page, theme] of [['home', 'dark'], ['about', 'light']]) try {
  await T.visit(site, page, theme); await P.js(() => scrollTo({ top: 300, behavior: 'instant' })); await P.js(() => document.querySelector('.skip-link').focus({ preventScroll: true })); await sleep(700); await T.take({ site, layout: 'top', way: 'upright', page, theme, place: 'skip-link' });
  say(`${site} ${page}: ${JSON.stringify(await P.js(() => { const s = document.querySelector('.skip-link'), b = s.getBoundingClientRect(), e = document.querySelector('.edge'); return { focused: document.activeElement === s, box: [b.x, b.y, b.width, b.height], first: document.querySelector('a[href], button, input, [tabindex]') === s, over: e ? Boolean(s.compareDocumentPosition(e) & 2) && getComputedStyle(s).zIndex === getComputedStyle(e).zIndex : null, edge: e && [getComputedStyle(e).display, getComputedStyle(e).backgroundColor, e.getBoundingClientRect().width, e.getBoundingClientRect().height] }; }))}`);
} catch (e) { say(`BROKE ${site} ${page}: ${e.message.slice(0, 300)}`); }
process.exit();
