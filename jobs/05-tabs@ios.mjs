// dev as it is, in Safari's three tab layouts, with its bar large and small: how far the page moves as the search opens, against the distance that would centre the field above the keyboard,
// and where the field comes to lie. The element tree with the search open is kept, for the names of what is on the keyboard.
import { writeFileSync } from 'node:fs';
import P from '../rig/phone.mjs';
import { tabs } from '../rig/settings.mjs';
import { tools, sleep } from '../rig/search-tools.mjs';
process.env.CALM ??= '45'; const OUT = process.env.OUT; await P.start(); const T = tools(P, OUT), { L } = T, { say } = L, PAGE = 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/', sums = []; let kept = false;
for (const layout of ['Top', 'Bottom', 'Compact']) {
  try { await tabs(layout, say, OUT); } catch (e) { say(`BROKE ${layout}: ${e.message.slice(0, 300)}`); continue; }
  for (const [bar, y] of [['large', 0], ['large', 400], ['large', 1500], ['small', 400], ['small', 1500]]) try {
    L.tagged(`${layout}, bar ${bar}, from ${y}: `); await T.ready(PAGE, { y, bar }); if (await P.tidy()) say('a tip was put away'); const o = await T.open();
    if (!kept) { kept = true; writeFileSync(`${OUT}/tree-open.txt`, String(await P.source().catch((e) => e.message)).slice(0, 700000)); }
    const f = o.s.field, centring = Math.round(((o.s.height - f[3]) / 2 - 17) * 10) / 10; T.story(o.l); await P.js(() => document.querySelector('site-search dialog').close()); await T.waitKeys(false); await sleep(900); const after = await T.read();
    const r = { layout, bar, before: o.before.scrollY, open: o.s.scrollY, page: o.s.pageTop, offset: o.s.offsetTop, after: after.scrollY, seesHigh: o.s.height, window: o.s.inner, fieldInPage: o.at.inPage, fieldOnScreen: o.at.onScreen, phoneSays: o.native && Math.round(o.native.y * 10) / 10, corner: Math.round(T.corner().y), centring, keyboard: o.keys && o.keys.y }; sums.push(r); say(`RESULT ${JSON.stringify(r)}`);
  } catch (e) { say(`BROKE ${layout} ${bar} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
}
writeFileSync(`${OUT}/sums.json`, JSON.stringify(sums, null, 1)); process.exit();
