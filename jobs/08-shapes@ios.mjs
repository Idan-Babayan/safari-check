// The shapes of the fix beside dev, opened from 1500px down: does the page move, and where does the field lie. Then the keyboard is put away with its tick and the field is tapped inside a
// word: does the page move for that, and where does the caret come down. dev from the top of the page, where nothing can scroll, says where the caret goes today.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { tools, sleep } from '../rig/search-tools.mjs';
process.env.CALM ??= '45'; const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['dev', 'sa', 'sb', 'sc', 'sd', 'se']), T = tools(P, OUT), { L } = T, { say } = L;
const done = async () => { const b = await P.seen('Done'); if (!b) throw new Error('no tick on the keyboard'); await L.tapAt(b.x + b.width / 2, b.y + b.height / 2); await T.waitKeys(false); return T.rest(); };
for (const [name, y] of [['dev', 0], ['dev', 1500], ['sa', 1500], ['sb', 1500], ['sc', 1500], ['sd', 1500], ['se', 1500], ['sc', 0]]) try {
  L.tagged(`${name}, from ${y}: `); const start = await T.ready(`${S[name]}/hackthebox/easy/busqueda/`, { y }); await P.tidy(); const o = await T.open('open', { photo: name === 'dev' || name === 'sc' });
  say(`SHAPE ${name} from ${y}, opened: page ${o.before.pageTop} to ${o.s.pageTop}, strayed ${o.moved}, field ${o.at.inPage} in the page, the phone says ${o.native && o.native.y}, corner ${T.corner().y.toFixed(0)}, keyboard ${Boolean(o.keys)}`); T.story(o.l);
  await P.type('one two three'); await sleep(1800); const typed = await T.read(); await T.take('typed'); const w0 = await T.words();
  const hid = await done(); await T.take('put away'); const w1 = await T.words(); say(`       after the tick: focused ${w1.focused}, caret ${w1.from}-${w1.to}, page ${hid.pageTop}`);
  const spot = async (i, label) => { const from = await T.read(); const [x, yy] = await T.letter(i); await T.tapAt(x + 2, yy); const k = await T.waitKeys(true, 8000), s = await T.rest(), l = await T.take(label), w = await T.words(), n = await T.native(); say(`SHAPE ${name} from ${y}, ${label}: caret ${w.from}-${w.to} of "${w.value}", keyboard ${Boolean(k)}, page ${from.pageTop} to ${s.pageTop}, strayed ${Math.round(T.strayed(l, from) * 10) / 10}, field ${T.place(s).inPage} in the page, the phone says ${n && n.y}`); return l; };
  T.story(await spot(5, 'tapped in "two" after the tick')); await L.shot('tapped again');
  await spot(10, 'tapped in "three" with the keyboard up'); await done(); await spot(1, 'tapped in "one" after the tick');
  const c = await P.seen('Cancel'); if (c) await L.tapAt(c.x + c.width / 2, c.y + c.height / 2); await T.waitKeys(false); const after = await T.rest(); say(`SHAPE ${name} from ${y}, after Cancel: page ${after.pageTop}, open ${after.open}, it began at ${start.pageTop}`);
} catch (e) { say(`BROKE ${name} ${y}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
process.exit();
