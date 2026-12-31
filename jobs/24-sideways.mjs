// dev beside the fix with the phone held sideways, both ways round, from the top and from 1500px down.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools } from '../rig/search-tools.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'still']), T = tools(P, OUT), { L } = T, { say } = L;
for (const way of ['left', 'right']) for (const [name, bar, y] of [['dev', 'large', 0], ['dev', 'large', 1500], ['dev', 'small', 1500], ['still', 'large', 1500], ['still', 'small', 1500]]) try {
  await L.face(way); L.tagged(`${way}, ${name}, bar ${bar}, from ${y}: `); const start = await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y, bar }), o = await T.open(); if (name === 'dev' && !P.back) T.story(o.l); const after = await T.cancel(), f = o.s.field;
  say(`RESULT ${JSON.stringify({ way, name, bar, from: y, corner: Math.round(T.corner().y), window: start.inner, before: o.before.scrollY, open: o.s.scrollY, after: after.scrollY, strayed: o.moved, offset: o.s.offsetTop, fieldInPage: o.at.inPage, onScreen: o.at.onScreen, seesHigh: o.s.height, centring: Math.round(((o.s.height - f[3]) / 2 - 17) * 10) / 10, cancel: after.reach, keyboard: Boolean(o.keys) })}`);
} catch (e) { say(`BROKE ${way} ${name} ${bar} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
await P.turn('upright').catch(() => {}); process.exit();
