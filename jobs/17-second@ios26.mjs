// A second tap, on dev and on the shapes of the fix. The search is opened from 1500px down and the keyboard is put away, with its tick while the field is empty and, on iOS 26.5, whose tick
// goes once a letter is typed, with a tap beside the field. Then the field is tapped again, empty and inside a word. Does the page move for that, and where does the caret come down? dev from
// the top of the page, where nothing can scroll, says where the caret goes today.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep } from '../rig/search-tools.mjs';
process.env.CALM ??= '45'; const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'sa', 'sb', 'sc', 'sd', 'se']), T = tools(P, OUT), { L } = T, { say } = L;
const away = async () => {
  const b = await P.seen('Done'); if (b) await L.tapAt(b.x + b.width / 2, b.y + b.height / 2); else { const f = (await T.read()).field; await T.tapAt(f[0] + f[2] / 2, f[1] + f[3] + 14); } const k = await T.waitKeys(false, 6000), s = await T.rest(), w = await T.words(); await T.take('put away');
  say(`       put away with ${b ? 'the tick' : 'a tap under the field'}: keyboard ${Boolean(k)}, focused ${w.focused}, caret ${w.from}-${w.to}, page ${s.pageTop}`);
};
for (const [name, y] of [['dev', 0], ['dev', 1500], ['sc', 1500], ['sd', 1500], ['se', 1500], ['sa', 1500], ['sb', 1500], ['sc', 0]]) try {
  L.tagged(`${name}, from ${y}: `); const start = await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y }); await P.tidy(); const o = await T.open('open', { photo: false }); say(`SHAPE ${name} from ${y}, opened: page ${o.before.pageTop} to ${o.s.pageTop}, strayed ${o.moved}, field ${o.at.inPage}, the phone says ${o.native && o.native.y}`);
  const spot = async (i, label, tell) => {
    const from = await T.read(), [x, yy] = await T.letter(i); await T.tapAt(x + 2, yy); const k = await T.waitKeys(true, 8000), s = await T.rest(), l = await T.take(label), w = await T.words(), n = await T.native();
    say(`SHAPE ${name} from ${y}, ${label}: caret ${w.from}-${w.to} of "${w.value}", keyboard ${Boolean(k)}, page ${from.pageTop} to ${s.pageTop}, strayed ${Math.round(T.strayed(l, from) * 10) / 10}, field ${T.place(s).inPage}, the phone says ${n && n.y}`); if (tell) T.story(l);
  };
  await away(); await spot(0, 'the empty field tapped again', name === 'dev' || name === 'sc');
  await P.type('one two three'); await sleep(2200); await T.take('typed'); await away(); await spot(5, 'tapped in "two", the keyboard away', name === 'dev' || name === 'sc'); await L.shot('tapped again');
  await spot(10, 'tapped in "three", the keyboard up'); await away(); await spot(1, 'tapped in "one", the keyboard away');
  const c = await P.seen('Cancel'); if (c) await L.tapAt(c.x + c.width / 2, c.y + c.height / 2); await T.waitKeys(false); const after = await T.rest(); say(`SHAPE ${name} from ${y}, after Cancel: page ${after.pageTop}, open ${after.open}, it began at ${start.pageTop}`);
} catch (e) { say(`BROKE ${name} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
process.exit();
