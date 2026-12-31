// The search, opened from any place on a page. It passes when the field comes to lie where it lies when the search is opened from the top, above a keyboard that really stands, and the phone
// itself sees it there; when the page behind has not moved in any frame, neither as the search opens, nor when the field is tapped again after the keyboard was put away, nor after Cancel; and
// when typing, the results, the clear button, a result and a second opening work. Safari scrolls a page to centre every field that takes the focus above its keyboard, and that is what this
// watches for. A page the reader has pinched is left to the browser, which has to bring the field into view there. Safari left and opened again is only reported.
import { tools, sleep, CLEAR, RESULT } from './search-tools.mjs';

const near = (a, b, by) => Math.abs(a - b) <= by;

export const search = async (P, OUT, url, { ways = ['upright', 'left', 'right'], only = /./, label = '' } = {}) => {
  const T = tools(P, OUT), { L } = T, { say, verdict } = L, home = {}; let says = 'Safari left and opened again was not asked';
  const still = (o, what) => verdict(o.moved <= 1, `the page has not moved in any frame ${what} (${o.moved} px, now at ${o.s.pageTop})`);
  // An iPhone held sideways can tell its accessibility tree nonsense about a field in plain sight, and Android can tell it nothing, so there the finger that has to find Cancel is the proof, and
  // the photograph.
  const placed = (o, way) => verdict(Boolean(o.keys) && o.at && near(o.at.inPage, home[way], 1) && (way !== 'upright' || (o.native ? near(o.native.y, o.at.onScreen, 2.5) : Boolean(P.back))), `the field lies ${o.at?.inPage} px below the page's corner with the keyboard up, as from the top (${home[way]}), at ${o.at?.onScreen} on the screen (the phone says ${o.native?.y})`);
  const CASES = {};

  // From every kind of place, with the browser's bar large and small, in both themes. The first of each way up is the measure for the rest.
  for (const way of ways) for (const [y, bar, theme] of way === 'upright' ? [[0, 'large', 'dark'], [400, 'large', 'light'], [1500, 'large', 'dark'], [400, 'small', 'dark'], [1500, 'small', 'light'], ['end', 'small', 'dark']] : [[0, 'large', 'dark'], [1500, 'small', 'light']]) {
    CASES[`${way}, from ${y}, bar ${bar}, ${theme}`] = async () => {
      await L.face(way); const start = await T.ready(url, { y, bar, theme }), o = await T.open(); if (y === 0) home[way] = o.at?.inPage; if (y === 0 && way === 'upright') Object.assign(home, { corner: T.corner().y, large: start.large });
      say(`       ${T.line(o.s)}`); placed(o, way); still(o, 'as the search opened'); const after = await T.cancel(); verdict(after.reach && !after.open && near(after.scrollY, start.scrollY, 1), `Cancel is in reach, shuts it, and the page is where it was (scrollY ${start.scrollY}, then ${after.scrollY})`);
    };
  }

  CASES['the field tapped again'] = async () => {
    await L.face('upright'); const start = await T.ready(url, { y: 1500, bar: 'small' }); await T.open(); await T.away(); let o = await T.again(0, 'the empty field tapped again'); placed(o, 'upright'); still(o, 'for that tap');
    await P.type('one two three'); await sleep(2200); await T.take('typed'); const a = await T.away(); verdict(a.gone && a.s.open, 'the keyboard is put away and the search stays open');
    o = await T.again(5, 'tapped in a word', { photo: true }); placed(o, 'upright'); still(o, 'for that tap'); verdict(o.from === o.to && o.from >= 4 && o.from <= 7, `the caret comes down in the word that was tapped, "two" (at ${o.from} of "${o.value}")`);
    o = await T.again(10, 'tapped in the last word, the keyboard up'); still(o, 'for a tap with the keyboard up'); verdict(o.from === o.to && o.from >= 8, `and in the last word (at ${o.from})`);
    const after = await T.cancel(); verdict(near(after.scrollY, start.scrollY, 1), `the page is where it was after Cancel (scrollY ${start.scrollY}, then ${after.scrollY})`);
  };

  CASES['typed, scrolled, cleared, followed'] = async () => {
    await L.face('upright'); await T.ready(url, { y: 1500, bar: 'small' }); let o = await T.open('open', { photo: false }); placed(o, 'upright'); await P.type('bandit'); await sleep(2500); let w = await T.words(), s = await T.rest(), l = await T.take('typed');
    verdict(w.value === 'bandit' && w.results > 0 && T.strayed(l, o.s) <= 1, `typing brings results, and the page behind stays (${w.results} for "${w.value}")`);
    const list = () => P.js(() => document.querySelector('site-search .dialog-frame').scrollTop), z = T.corner(), f = s.field; await L.drag(z.x + f[0] + 120, z.y + f[1] + 260, z.x + f[0] + 120, z.y + f[1] + 100, 350, 200); await sleep(1500); const gone = await list(); l = await T.take('scrolled'); await L.shot('results scrolled');
    verdict(gone > 40 && T.strayed(l, o.s) <= 1, `a finger scrolls the results alone (${Math.round(gone)} px)`); await P.js(() => { document.querySelector('site-search .dialog-frame').scrollTop = 0; }); await sleep(700);
    await T.tap(CLEAR); await sleep(1500); w = await T.words(); verdict(w.value === '' && w.results === 0, 'the clear button empties the field'); o = await T.again(0, 'tapped after the clear button'); placed(o, 'upright'); still(o, 'for the tap after it');
    await P.type('forest'); await sleep(2500); await T.rest(); if (P.back) await P.back(); await sleep(1200); const want = await P.js((q) => new URL(document.querySelector(q).href).pathname, RESULT); await T.tap(RESULT); let at = ''; for (let i = 0; i < 25 && at !== want; i++) { await sleep(600); at = await P.js('return location.pathname').catch(() => ''); } verdict(at === want, `a result answers a tap (now at ${at})`);
  };

  CASES['twice in a row'] = async () => {
    await L.face('upright'); const start = await T.ready(url, { y: 1500, bar: 'small' }); let o = await T.open('first', { photo: false }); placed(o, 'upright'); await T.cancel(); o = await T.open('second'); placed(o, 'upright'); still(o, 'the second time either'); const after = await T.cancel(); verdict(near(after.scrollY, start.scrollY, 1), `the page is where it was (scrollY ${start.scrollY}, then ${after.scrollY})`);
  };

  CASES['on a pinched page'] = async () => {
    await L.face('upright'); const s = await T.pinched(url, { y: 0 }); if (!verdict(s.zoom > 1.5, `the page is magnified, ${s.zoom} times`)) return; const o = await T.open(), n = await L.state(), f = await L.seen('site-search dialog input'), w = Number(n.vis.split('x')[0]) * n.zoom;
    // Safari goes back to the page's own size for it. Chrome keeps the zoom, and shows the field from its beginning, where the words will be.
    verdict(Boolean(o.keys) && f && f.x >= -2 && f.x < w * 0.25 && f.y >= -2, `the field's beginning is on the screen (${f && `${f.x},${f.y}`} of ${Math.round(w)}, the page ${n.zoom} times)`); await T.cancel();
  };

  CASES['Safari left and opened again'] = async () => {
    await L.face('upright'); await T.ready(url, { y: 1500, bar: 'small' }); const o = await T.open('open', { photo: false }); await P.leave(); await sleep(4000); await P.comeBack(); await sleep(3000); const keys = await T.waitKeys(true, 9000), s = await T.rest(), l = await T.take('back again'), n = await T.native(); await L.shot('back again'); T.story(l);
    says = `Safari left and opened again with the search open: the keyboard ${keys ? 'comes back by itself' : 'stays away'}, the page moved ${Math.round((s.pageTop - o.s.pageTop) * 10) / 10} px (at most ${T.strayed(l, o.s)}), the field at ${T.place(s)?.inPage} for ${home.upright}, ${n ? Math.round(n.y) : 'nowhere'} on the screen`.replaceAll('Safari', P.back ? 'Chrome' : 'Safari'); say(`       ${says}`); await T.cancel();
  };

  // A new phone's Safari has its tabs in the Compact layout, which every case above has seen. The other two are chosen in the Settings app, as a reader would, and the first is put back. The page proves
  // each: with the address at the top its corner lies lower, and with a bar of tabs at the bottom less of it shows. A layout that could not be chosen fails, or a run would pass without it.
  if (!P.back) CASES["Safari's other tab layouts"] = async () => {
    const { tabs } = await import('./settings.mjs'); await L.face('upright');
    for (const [layout, bars] of [['Top', ['large', 'small']], ['Bottom', ['small']], ['Compact', []]]) {
      try { await tabs(layout, say, OUT); } catch (e) { say(`BROKE ${layout}: ${e.message.slice(0, 400)}`); verdict(false, `the tab layout ${layout} can be chosen in Safari's settings`); await P.awake(say); continue; }
      for (const bar of bars) {
        const start = await T.ready(url, { y: 1500, bar }), y = T.corner().y, o = await T.open(`open, ${layout}, bar ${bar}`); say(`       ${layout}, bar ${bar}: ${T.line(o.s)}`);
        verdict(layout === 'Top' ? y > home.corner + 20 : near(y, home.corner, 2) && start.large < home.large - 20, `Safari has its tabs at ${layout} (the page's corner at ${Math.round(y)}, ${start.large} high under the large bar; Compact has ${Math.round(home.corner)} and ${home.large})`);
        placed(o, 'upright'); still(o, `with the tabs at ${layout}, bar ${bar}`); const after = await T.cancel(); verdict(after.reach && near(after.scrollY, start.scrollY, 1), `Cancel answers there, and the page is where it was (scrollY ${start.scrollY}, then ${after.scrollY})`);
      }
    }
  };

  for (const [name, f] of Object.entries(CASES)) { if (!only.test(name)) continue; L.tagged(`${label}${name}: `); try { await f(); } catch (e) { say(`BROKE ${name}: ${e.stack.slice(0, 600)}`); verdict(false, 'the test ran to its end'); await L.shot('broke'); } }
  await P.turn('upright').catch(() => {}); const { good, bad } = L.score(); say(`SEARCH ${label}${bad ? `${bad} of ${good + bad} FAILED` : `ALL ${good} PASSED`}`); return { good, bad, says };
};
