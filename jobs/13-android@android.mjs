// Android: dev beside the fix, from every kind of place with Chrome's bar large and small, then a tap in the field after Back has put the keyboard away, then a page pinched first.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep, OPEN } from '../rig/search-tools.mjs';
P.adb('shell', 'settings', 'put', 'secure', 'show_ime_with_hard_keyboard', '1');
const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'sc']), T = tools(P, OUT), { L } = T, { say } = L;
for (const [name, bar, theme, y] of [['dev', 'large', 'dark', 0], ['sc', 'large', 'dark', 0], ['dev', 'small', 'light', 1500], ['sc', 'small', 'light', 1500], ['sc', 'large', 'dark', 400], ['sc', 'small', 'dark', 'end']]) try {
  L.tagged(`${name}, bar ${bar}, ${theme}, from ${y}: `); await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y, bar, theme }); await P.tidy(); const o = await T.open(); const r = { name, bar, theme, from: y, before: o.before.scrollY, open: o.s.scrollY, strayed: o.moved, fieldInPage: o.at.inPage, phoneSays: o.native && Math.round(o.native.y * 10) / 10, keyboard: Boolean(o.keys) };
  await P.type('one two three'); await sleep(2500); await P.back(); await T.waitKeys(false); const hid = await T.rest(), w1 = await T.words(); r.afterBack = `open ${hid.open}, focused ${w1.focused}`;
  const f = await P.seen('field'), b = await L.box('site-search dialog input'), [lx] = await T.letter(5); await L.tapAt(f.x + (lx - b.x) + 2, f.y + f.height / 2); await T.waitKeys(true); const s = await T.rest(), w = await T.words(), n = await P.seen('field'); r.again = `caret ${w.from}-${w.to} of "${w.value}", scrollY ${s.scrollY}, field ${T.place(s).inPage}, the phone says ${n && Math.round(n.y * 10) / 10}, keyboard ${Boolean(await P.keyboard())}`; await L.shot('tapped again');
  await P.js(() => document.querySelector('site-search dialog').close()); await T.waitKeys(false); r.after = (await T.rest()).scrollY; say(`RESULT ${JSON.stringify(r)}`);
} catch (e) { say(`BROKE ${name} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
for (const name of ['dev', 'sc']) try {
  L.tagged(`${name}, magnified: `); await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y: 1500 }); await L.step('pinched', () => L.pinch(260, 420, 80, 220, { hold: 250 }), { settle: 1800, photo: false });
  for (let i = 0; i < 5; i++) { await L.told(); const b = await L.box(OPEN), s = await L.state(), [ex, ey] = s.eye, [vw, vh] = s.vis.split(' at ')[0].split('x').map(Number); if (b.x >= ex && b.x + b.w <= ex + vw && b.y >= ey && b.y + b.h <= ey + vh) break; await L.step('moved', () => L.drag(300, 300, 90, 620, 300, 150), { settle: 1500, photo: false }); }
  await L.told(); await sleep(1500); await L.step('ready', async () => {}, { settle: 300 }); const o = await T.open('open, magnified'), a = await L.state(); await P.type('bandit'); await sleep(2500); await L.shot('typed, magnified'); const t = await L.state();
  say(`RESULT ${JSON.stringify({ name, magnified: a.zoom, sees: a.vis, eye: a.eye, field: o.s.field, phoneSays: o.native, keyboard: Boolean(o.keys), typedSees: t.vis, typedZoom: t.zoom })}`); await P.js(() => document.querySelector('site-search dialog').close()); await sleep(800);
} catch (e) { say(`BROKE ${name} magnified: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
process.exit();
