// Chrome on Android with the change and without it, for comparing to the pixel. Every build is served from one and the same address in turn, the phone's clock is held, and motion is off.
import { readFileSync } from 'node:fs';
import P from '../rig/phone.mjs';
import { serve } from '../rig/serve.mjs';
import { PAGES, roots, sleep, strip } from '../rig/strip.mjs';
const OUT = process.env.OUT, port = 4620, url = `http://localhost:${port}`;
for (const k of ['animator_duration_scale', 'transition_animation_scale', 'window_animation_scale']) P.adb('shell', 'settings', 'put', 'global', k, '0');
P.adb('shell', 'settings', 'put', 'global', 'sysui_demo_allowed', '1'); for (const a of [['enter'], ['clock', '-e', 'hhmm', '1200'], ['notifications', '-e', 'visible', 'false'], ['battery', '-e', 'level', '100', '-e', 'plugged', 'false'], ['network', '-e', 'wifi', 'show', '-e', 'level', '4']]) P.adb('shell', 'am', 'broadcast', '-a', 'com.android.systemui.demo', '-e', 'command', ...a);
await P.start(); const at = await roots(P, ['dev', 'edge', 'foot']); P.adb('reverse', `tcp:${port}`, `tcp:${port}`);
for (const site of ['dev', 'edge', 'foot', 'dev']) {
  const again = site === 'dev' && at.taken, s = await serve({ port, name: site, root: at[site], files: ['still.js', 'still.css'] }); at.taken = true; const T = strip(P, OUT, { it: url }), { L } = T, { say } = L;
  for (const [page, theme] of [['home', 'dark'], ['about', 'light'], ['about', 'dark']]) try {
    if (again && page === 'about' && theme === 'dark') continue;
    await T.visit('it', page, theme); await P.js(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.decode().catch(() => 0))); await document.fonts.ready; });
    const how = await P.js(() => ({ still: matchMedia('(prefers-reduced-motion: reduce)').matches, asks: CSS.supports('-webkit-touch-callout', 'none'), edge: document.querySelector('.edge') && getComputedStyle(document.querySelector('.edge')).display, mask: getComputedStyle(document.body, '::before').maskImage, light: getComputedStyle(document.body, '::before').backgroundImage.slice(0, 60) }));
    say(`${site}${again ? ' again' : ''} ${page} ${theme}: ${JSON.stringify(how)}`);
    for (const [place, y, bare] of [['top', 0], ['900', 900], ['900-bare', 900, true], ['far-bare', 3300, true]]) {
      if (bare) { await L.hand(220); await sleep(500); } await P.js((to) => scrollTo({ top: to, behavior: 'instant' }), y); await sleep(1700);
      const w = await P.js('return [innerHeight, Math.round(scrollY)]'); await P.shot(`${OUT}/${page}-${theme}-${place}-${site}${again ? '2' : ''}.png`); say(`   ${place}: window ${w[0]}, y ${w[1]}`);
    }
  } catch (e) { say(`BROKE ${site} ${page} ${theme}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
  s.close(); await sleep(400);
}
for (const k of ['animator_duration_scale', 'transition_animation_scale', 'window_animation_scale']) P.adb('shell', 'settings', 'put', 'global', k, '1'); process.exit();
