// dev and the change at the very same places, for the eye: Safari's bar whole again after a scroll, then the page put at an exact height by script, which leaves the bar as it is.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { NEW, builds, sleep, strip } from '../rig/strip.mjs';
const OUT = process.env.OUT; process.env.CALM ??= '30'; await P.start(); const T = strip(P, OUT, await builds(P, ['dev', NEW])), { say } = T.L; await P.turn('upright'); T.L.forget();
for (const [page, theme, at] of [['home', 'dark', [700, 1666]], ['about', 'light', [850, 2100]], ['about', 'dark', [850]]]) for (const site of ['dev', NEW]) try {
  await T.visit(site, page, theme); await sleep(700); if (P.tidy) await P.tidy(); const large = await T.high(); await T.down(500); await T.L.bar('large', large);
  for (const y of at) { await P.js((q) => scrollTo({ top: q, behavior: 'instant' }), y); await sleep(1500); await T.take({ site, layout: 'top', way: 'upright', page, theme, place: `at-${y}` }); }
} catch (e) { say(`BROKE ${site} ${page} ${theme}: ${e.stack.slice(0, 500)}`); await T.L.shot('broke'); }
process.exit();
