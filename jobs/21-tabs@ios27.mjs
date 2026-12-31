// Safari's three tab layouts, dev beside the fix as a build writes it, scrolled, with the bar large and small. The layout is proved by where the page's corner is.
import { writeFileSync } from 'node:fs';
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tabs } from '../rig/settings.mjs';
import { tools, sleep } from '../rig/search-tools.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'still']), T = tools(P, OUT), { L } = T, { say } = L, sums = [];
for (const layout of ['Top', 'Bottom', 'Compact']) {
  try { await tabs(layout, say, OUT); } catch (e) { say(`BROKE ${layout}: ${e.message.slice(0, 300)}`); await P.awake(say).catch(() => {}); continue; }
  for (const [name, bar, y] of [['dev', 'large', 1500], ['dev', 'small', 1500], ['dev', 'small', 400], ['still', 'large', 0], ['still', 'large', 1500], ['still', 'small', 1500], ['still', 'small', 400]]) try {
    L.tagged(`${layout}, ${name}, bar ${bar}, from ${y}: `); const start = await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y, bar }), o = await T.open(); if (name === 'dev') T.story(o.l); const after = await T.cancel();
    const f = o.s.field, r = { layout, name, bar, from: y, corner: Math.round(T.corner().y), window: start.inner, before: o.before.scrollY, open: o.s.scrollY, after: after.scrollY, strayed: o.moved, offset: o.s.offsetTop, fieldInPage: o.at.inPage, phoneSays: o.native && o.native.y, seesHigh: o.s.height, centring: Math.round(((o.s.height - f[3]) / 2 - 17) * 10) / 10, cancel: after.reach }; sums.push(r); say(`RESULT ${JSON.stringify(r)}`);
  } catch (e) { say(`BROKE ${layout} ${name} ${bar} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
}
writeFileSync(`${OUT}/sums.json`, JSON.stringify(sums, null, 1)); process.exit();
