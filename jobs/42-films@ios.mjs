// The theme button tapped at the top of the page and filmed: on a writeup, on About as dev has it, and on About with the change. Each is tapped twice, there and back.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { filmed } from '../rig/strip-film.mjs';
import { NEW, builds, sleep, strip } from '../rig/strip.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT, await builds(P, ['dev', NEW])), { L } = T, { say } = L; await P.turn('upright');
for (const [site, page, button] of [['dev', 'writeup', '[data-theme-toggle]'], [NEW, 'about', '#themeToggle'], ['dev', 'about', '#themeToggle']]) for (const theme of ['dark', 'light']) try {
  await T.visit(site, page, theme); await sleep(900); await P.tidy(); L.forget(); await L.corner(); const b = await L.box(button), here = b.w > 0 && b.y >= 0 && b.y < 300, [x, y] = here ? await L.screenOf(b.x + b.w / 2, b.y + b.h / 2) : [0, 0]; if (!here) say(`${page}: its button is in the menu, so a script presses it`);
  const r = await filmed(P, L, OUT, `${site}-${page}-from-${theme}`, async () => { if (here) await L.tapAt(x, y); else await P.js((q) => document.querySelector(q).click(), button); }); const is = await P.js(() => document.documentElement.dataset.theme); L.verdict(is !== theme && r.n > 5, `${site} ${page}: the button took the page from ${theme} to ${is}, in ${r.n} frames`);
} catch (e) { say(`BROKE ${site} ${page} ${theme}: ${e.stack.slice(0, 500)}`); await L.shot('broke'); }
process.exit();
