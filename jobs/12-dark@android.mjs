// About in dark again, dev beside dev and the change beside the change: how much two loads of one build differ by themselves.
import P from '../rig/phone.mjs';
import { serve } from '../rig/serve.mjs';
import { roots, sleep, strip } from '../rig/strip.mjs';
const OUT = process.env.OUT, port = 4620, url = `http://localhost:${port}`; for (const k of ['animator_duration_scale', 'transition_animation_scale', 'window_animation_scale']) P.adb('shell', 'settings', 'put', 'global', k, '0');
await P.start(); const at = await roots(P, ['dev', 'edge', 'foot']); P.adb('reverse', `tcp:${port}`, `tcp:${port}`); let n = 0;
for (const site of ['dev', 'edge', 'dev', 'foot', 'dev', 'edge', 'dev']) {
  n++; const s = await serve({ port, name: site, root: at[site], files: ['still.js', 'still.css'] }), T = strip(P, OUT, { it: url }), { L } = T, { say } = L;
  try {
    for (const [theme, places] of [['dark', [['top', 0], ['900', 900], ['far', 3300]]], ['light', [['far', 3300]]]]) {
      await T.visit('it', 'about', theme); await P.js(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.decode().catch(() => 0))); await document.fonts.ready; });
      for (const [place, y] of places) { await P.js((to) => scrollTo({ top: to, behavior: 'instant' }), y); await sleep(1700); const w = await P.js('return [innerHeight, scrollY, document.documentElement.scrollHeight]'); await P.shot(`${OUT}/${theme}-${place}-${n}-${site}.png`); say(`${n} ${site} ${theme} ${place}: ${w}`); }
    }
  } catch (e) { say(`BROKE ${n} ${site}: ${e.stack.slice(0, 300)}`); await L.shot('broke'); }
  s.close(); await sleep(400);
}
process.exit();
