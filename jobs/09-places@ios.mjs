// dev and the shapes with Safari's bar small and large, in both themes, from every kind of place on a page: does the page move in any frame, and where does the field lie.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep } from '../rig/search-tools.mjs';
process.env.CALM ??= '45'; const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'sa', 'sc']), T = tools(P, OUT), { L } = T, { say } = L;
for (const [name, bar, theme, y] of [['dev', 'small', 'dark', 400], ['dev', 'small', 'dark', 1500], ['dev', 'small', 'light', 'end'], ['sc', 'small', 'dark', 400], ['sc', 'small', 'dark', 1500], ['sc', 'small', 'light', 'end'], ['sc', 'large', 'dark', 0], ['sc', 'large', 'light', 400], ['sa', 'small', 'dark', 1500], ['dev', 'small', 'dark', 1500]]) try {
  L.tagged(`${name}, bar ${bar}, ${theme}, from ${y}: `); await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y, bar, theme }); await P.tidy(); const o = await T.open(); if (name === 'dev') T.story(o.l);
  const c = await P.seen('Cancel'); if (c && c.y > 40) await L.tapAt(c.x + c.width / 2, c.y + c.height / 2); else await P.js(() => document.querySelector('site-search dialog').close()); await T.waitKeys(false); const after = await T.rest();
  say(`RESULT ${JSON.stringify({ name, bar, theme, from: y, before: o.before.scrollY, open: o.s.scrollY, after: after.scrollY, strayed: o.moved, offset: o.s.offsetTop, fieldInPage: o.at.inPage, phoneSays: o.native && Math.round(o.native.y * 10) / 10, corner: Math.round(T.corner().y), seesHigh: o.s.height, window: o.before.inner, cancel: c ? Math.round(c.y) : 'none', keyboard: Boolean(o.keys) })}`);
} catch (e) { say(`BROKE ${name} ${bar} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
process.exit();
