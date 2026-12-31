// The two candidates beside dev on Android: opened from three places, then on a page pinched first, with the magnifier on the screen as a reader needs it.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep, OPEN } from '../rig/search-tools.mjs';
P.adb('shell', 'settings', 'put', 'secure', 'show_ime_with_hard_keyboard', '1');
const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'sa', 'sb']), T = tools(P, OUT), { L } = T, { say } = L;
for (const [name, origin] of Object.entries(S)) {
  const url = `${origin}/hackthebox/easy/busqueda/`;
  for (const y of [0, 1500]) try {
    L.tagged(`${name}, from ${y}: `); await T.ready(url, { y }); const o = await T.open(); say(`OPEN ${name} from ${y}: ${T.line(o.s)}; at ${JSON.stringify(o.at)}, the phone says ${JSON.stringify(o.native)}, moved ${o.moved}, keyboard ${JSON.stringify(o.keys)}`);
    await P.js(() => document.querySelector('site-search dialog').close()); await T.waitKeys(false); await sleep(800);
  } catch (e) { say(`BROKE ${name} ${y}: ${e.stack.slice(0, 400)}`); }
  try {
    L.tagged(`${name}, magnified: `); await T.ready(url, { y: 1500 }); await L.step('pinched', () => L.pinch(260, 420, 80, 220, { hold: 250 }), { settle: 1800 });
    // To the bar's right end: the page is pulled down and to the left, one finger at a time.
    for (let i = 0; i < 3; i++) await L.step('moved', () => L.drag(300, 300, 90, 620, 300, 150), { settle: 900, photo: false });
    const s = await L.state(), b = await L.box(OPEN); say(`       the magnifier is at ${JSON.stringify(b)}, eye ${s.eye}, sees ${s.vis}`);
    const o = await T.open('open, magnified'); say(`OPEN ${name}, magnified: ${T.line(o.s)} zoom ${o.s.scale}; the phone says ${JSON.stringify(o.native)}`); T.story(o.l);
    await P.type('bandit'); await sleep(2500); await L.shot('typed, magnified'); say(`TYPED ${name}, magnified: ${T.line(await T.read())} zoom ${(await T.read()).scale}`);
    await P.js(() => document.querySelector('site-search dialog').close()); await sleep(800);
  } catch (e) { say(`BROKE ${name} magnified: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
}
process.exit();
