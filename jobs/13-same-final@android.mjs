// Chrome on Android with the build that ships and without it, each twice, to the pixel: one address for both, the phone's clock held, motion off, and a picture kept only once two in a row are alike.
import { readFileSync } from 'node:fs';
import P from '../rig/phone.mjs';
import { serve } from '../rig/serve.mjs';
import { NEW, roots, sleep, strip } from '../rig/strip.mjs';
const OUT = process.env.OUT, port = 4620, url = `http://localhost:${port}`, KEYS = ['animator_duration_scale', 'transition_animation_scale', 'window_animation_scale'];
for (const k of KEYS) P.adb('shell', 'settings', 'put', 'global', k, '0');
P.adb('shell', 'settings', 'put', 'global', 'sysui_demo_allowed', '1'); for (const a of [['enter'], ['clock', '-e', 'hhmm', '1200'], ['notifications', '-e', 'visible', 'false'], ['battery', '-e', 'level', '100', '-e', 'plugged', 'false'], ['network', '-e', 'wifi', 'show', '-e', 'level', '4']]) P.adb('shell', 'am', 'broadcast', '-a', 'com.android.systemui.demo', '-e', 'command', ...a);
await P.start(); const at = await roots(P, ['dev', NEW]), times = {}; P.adb('reverse', `tcp:${port}`, `tcp:${port}`);
const settled = async (file) => { let was = null; for (let i = 0; i < 6; i++) { await P.shot(file); const now = readFileSync(file); if (was?.equals(now)) return i; was = now; await sleep(700); } return -1; };
for (const site of ['dev', NEW, 'dev', NEW]) {
  const n = (times[site] = (times[site] ?? 0) + 1), s = await serve({ port, name: site, root: at[site], files: ['still.js', 'still.css'] }), T = strip(P, OUT, { it: url }), { L } = T, { say } = L, tag = `${site === 'dev' ? 'dev' : 'new'}${n}`;
  for (const [page, theme] of [['home', 'dark'], ['about', 'light'], ['about', 'dark']]) try {
    await T.visit('it', page, theme); await P.js(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.decode().catch(() => 0))); await document.fonts.ready; });
    const how = await P.js(() => ({ asks: CSS.supports('-webkit-touch-callout', 'none'), edge: document.querySelector('.edge') && getComputedStyle(document.querySelector('.edge')).display, mask: getComputedStyle(document.body, '::before').maskImage, light: getComputedStyle(document.body, '::before').backgroundImage.slice(0, 40) })); say(`${tag} ${page} ${theme}: ${JSON.stringify(how)}`);
    for (const [place, y, bare] of [['top', 0], ['900', 900], ['900-bare', 900, true], ['far-bare', 3300, true]]) {
      if (bare) { await L.hand(220); await sleep(500); } await P.js((to) => scrollTo({ top: to, behavior: 'instant' }), y); await sleep(900);
      const k = await settled(`${OUT}/${page}-${theme}-${place}-${tag}.png`), w = await P.js('return [innerHeight, Math.round(scrollY)]'); say(`   ${place}: window ${w[0]}, y ${w[1]}, still at picture ${k + 1}`);
    }
  } catch (e) { say(`BROKE ${tag} ${page} ${theme}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
  s.close(); await sleep(400);
}
for (const k of KEYS) P.adb('shell', 'settings', 'put', 'global', k, '1'); process.exit();
