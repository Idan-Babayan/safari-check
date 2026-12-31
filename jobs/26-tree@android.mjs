// What Android's tree holds sideways with the search open: is the web view in it?
import { writeFileSync } from 'node:fs';
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep } from '../rig/search-tools.mjs';
const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['still']), T = tools(P, OUT), { L } = T, { say } = L; const count = async (w) => { const s = await P.source(); const c = {}; for (const m of s.matchAll(/<(android[\w.]*|com[\w.]*)/g)) c[m[1]] = (c[m[1]] ?? 0) + 1; say(`${w}: ${s.length} long, web views ${c['android.webkit.WebView'] ?? 0}, fields ${c['android.widget.EditText'] ?? 0}, ${Object.keys(c).length} kinds; corner ${JSON.stringify(await P.corner())}`); return s; };
for (const way of ['upright', 'left']) { await L.face(way); await T.ready(`${S.still}/hackthebox/easy/busqueda/`, { y: 0 }); writeFileSync(`${OUT}/${way}-shut.xml`, await count(`${way}, shut`)); const o = await T.open('open'); writeFileSync(`${OUT}/${way}-open.xml`, await count(`${way}, open`)); say(`RESULT ${way}: ${JSON.stringify({ at: o.at, native: o.native, corner: T.corner() })}`); await T.cancel(); }
await P.turn('upright'); process.exit();
