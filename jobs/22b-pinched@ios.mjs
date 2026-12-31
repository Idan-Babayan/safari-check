// A page pinched around the magnifier itself, so that Safari's bar stays small, scrolled and at the top: dev beside the fix, which leaves such a page to Safari. Three times each when scrolled,
// because on iOS 27 the page is put back only now and then.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep, OPEN } from '../rig/search-tools.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'still', 'sb']), T = tools(P, OUT), { L } = T, { say } = L;
for (const [name, y, n] of [['dev', 0, 1], ['still', 0, 1], ['sb', 0, 1], ['dev', 1500, 1], ['still', 1500, 1], ['sb', 1500, 1], ['dev', 1500, 2], ['still', 1500, 2], ['dev', 1500, 3], ['still', 1500, 3]]) try {
  L.tagged(`${name}, pinched, from ${y}, ${n}: `); await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y, bar: y ? 'small' : 'large' }); const b = await L.box(OPEN), z = T.corner();
  await L.step('pinched', () => L.pinch(z.x + b.x + b.w / 2 - 42, z.y + b.y + b.h / 2 + 12, 70, 130, { angle: 0, hold: 250 }), { settle: 1900, photo: false }); const s = await L.state(), m = await L.box(OPEN), [mx, my] = [z.x + (m.x + m.w / 2 - s.eye[0]) * s.zoom, z.y + (m.y + m.h / 2 - s.eye[1]) * s.zoom]; await T.take('pinched');
  const before = await T.read(); say(`       the magnifier is at ${mx.toFixed(0)},${my.toFixed(0)} of the screen`); if (my < z.y) throw new Error('the magnifier is off the screen'); await L.tapAt(mx, my); const o = await T.came('open', before, true), a = await L.state(), f = await L.seen('site-search dialog input'); const back = await T.cancel();
  say(`RESULT ${JSON.stringify({ name, from: y, zoom: s.zoom, window: s.win, then: a.zoom, before: before.pageTop, open: o.s.pageTop, after: back.pageTop, offset: o.s.offsetTop, fieldSeenAt: f && [f.x, f.y], phoneSays: o.native && [o.native.x, o.native.y], cancel: back.reach })}`);
} catch (e) { say(`BROKE ${name} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
process.exit();
