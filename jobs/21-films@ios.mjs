// The theme button tapped at the top of the page and filmed, there and back: on About as dev has it, on a writeup, whose strip is as it should be, and on About as production has it.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { filmed } from '../rig/strip-film.mjs';
import { sleep, strip } from '../rig/strip.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT), { L } = T, { say } = L; await P.turn('upright');
for (const [site, page, button] of [['dev', 'about', '#themeToggle'], ['dev', 'writeup', '[data-theme-toggle]'], ['main', 'about', '#themeToggle']]) for (const theme of ['dark', 'light']) await T.safely(`${site} ${page} ${theme}`, async () => {
  await T.visit(site, page, theme); await sleep(900); if (P.tidy) await P.tidy(); L.forget(); await L.corner(); const b = await L.box(button), here = b && b.w > 0 && b.y >= 0 && b.y < 300, [x, y] = here ? await L.screenOf(b.x + b.w / 2, b.y + b.h / 2) : [0, 0]; if (!here) say(`${page}: its button is in the menu, so a script presses it`);
  const r = await filmed(P, L, OUT, `${site}-${page}-from-${theme}`, async () => { if (here) await L.tapAt(x, y); else await P.js((q) => document.querySelector(q).click(), button); }); const is = await P.js(() => document.documentElement.dataset.theme); L.verdict(is !== theme && r.n > 5, `${site} ${page}: the button took the page from ${theme} to ${is}, in ${r.n} frames`);
});
say('RESULT this job is through'); process.exit();
