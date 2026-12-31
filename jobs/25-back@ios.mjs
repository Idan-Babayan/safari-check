// Safari left with the search open and opened again: dev, the fix, and the fix with three small cures. Does the keyboard come back, does the page move, and where does the field lie?
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep } from '../rig/search-tools.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['still', 'r3', 'r4']), T = tools(P, OUT), { L } = T, { say } = L;
// 'focus' reaches the window and the field without a focusin, so it is written down here as well.
const LISTEN = () => { for (const [t, n] of [[window, 'window'], [document, 'document']]) for (const e of ['focus', 'blur']) t.addEventListener(e, (v) => { (window.__heard ??= []).push(`${Math.round(performance.now())} ${n} ${e} ${v.target === window ? 'window' : v.target === document ? 'document' : v.target.tagName}`); }, true); };
for (const [name, n] of [['r4', 1], ['still', 1], ['r4', 2], ['still', 2], ['r4', 3], ['r3', 1], ['still', 3], ['r3', 2]]) try {
  L.tagged(`${name}, left and back, ${n}: `); await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y: 1500, bar: 'small' }); await P.js(LISTEN); const o = await T.open('open', { photo: false }); await P.leave(); await sleep(4000); await P.comeBack(); await sleep(3500); const keys = await T.waitKeys(true, 7000), s = await T.rest(), l = await T.take('back'), w = await T.words(); await L.shot('back again'); T.story(l); say('       heard: ' + (await P.js('return (window.__heard || []).join(", ")')));
  say(`SHAPE ${name} ${n}, left and back: keyboard ${Boolean(keys)}, focused ${w.focused}, page ${o.s.pageTop} to ${s.pageTop}, strayed ${T.strayed(l, o.s)}, field ${T.place(s)?.inPage}`); if (!keys) { const a = await T.again(0, 'tapped after coming back'); say(`SHAPE ${name} ${n}, then the field tapped: keyboard ${Boolean(a.keys)}, page ${a.before.pageTop} to ${a.s.pageTop}, strayed ${a.moved}, field ${a.at?.inPage}`); } await T.cancel();
} catch (e) { say(`BROKE ${name}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
process.exit();
