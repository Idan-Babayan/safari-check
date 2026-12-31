// A double tap on a word of the field and a long press on it, with the keyboard up and away: what is selected, and whether the page moves. dev from the top says what happens today.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep } from '../rig/search-tools.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'still']), T = tools(P, OUT), { L } = T, { say } = L;
for (const [name, y] of [['dev', 0], ['still', 0], ['dev', 1500], ['still', 1500]]) try {
  L.tagged(`${name}, from ${y}: `); await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y }); await T.open('open', { photo: false }); await P.type('one two three'); await sleep(2200); await T.take('typed');
  const at = async () => { const [x, yy] = await T.letter(5), s = await T.read(), c = T.corner(); return [c.x + x + 4, c.y + yy - s.corner]; };
  const did = async (label, f) => { const from = await T.read(), [x, yy] = await at(); await f(x, yy); await sleep(900); const k = await T.waitKeys(true, 6000), s = await T.rest(), l = await T.take(label), w = await T.words(); say(`SHAPE ${name} from ${y}, ${label}: ${w.from}-${w.to} "${w.value.slice(w.from, w.to)}", focused ${w.focused}, keyboard ${Boolean(k)}, strayed ${T.strayed(l, from)}, field ${T.place(s).inPage}`); await L.shot(label); };
  await did('double tap, keyboard up', (x, yy) => L.doubleTap(x, yy)); await T.away(); await did('double tap, keyboard away', (x, yy) => L.doubleTap(x, yy)); await T.away(); await did('long press, keyboard away', (x, yy) => P.fingers([[0, x, yy], [900, x, yy]])); await T.away(); await did('one tap, keyboard away', (x, yy) => L.tapAt(x, yy)); await did('long press, keyboard up', (x, yy) => P.fingers([[0, x, yy], [900, x, yy]]));
  await T.cancel();
} catch (e) { say(`BROKE ${name} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
process.exit();
