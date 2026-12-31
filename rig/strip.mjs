// The strip above a page (behind the clock and Safari's address) and the line where the page begins under it. A page is photographed as a reader comes by it: at its top, a little way down,
// some 800px down, far down, and scrolled back up until Safari's bar has returned. Everything is scrolled with a finger, because Safari's bars answer nothing else. What each photograph holds is
// written beside it in shots.jsonl: the page's corner on the screen (which is the line), the window's height, the scroll position. The measuring is done elsewhere, on the photographs.
import { appendFileSync, cpSync, existsSync, rmSync } from 'node:fs';
import { lab, sleep } from './steps.mjs';
import { serve } from './serve.mjs';
import { sites } from './sites.mjs';

// The builds: dev as it is, and with the files in rig/edge or rig/foot laid over it, which are the change as a build makes it, without the foot of the screen and with it.
export const roots = async (P, names) => {
  await sites(P, ['dev']);
  for (const n of names) if (n !== 'dev') { if (!existsSync(`rig/${n}`)) throw new Error(`no rig/${n}`); rmSync(`sites/${n}`, { recursive: true, force: true }); cpSync('sites/dev', `sites/${n}`, { recursive: true }); cpSync(`rig/${n}`, `sites/${n}`, { recursive: true }); }
  return Object.fromEntries(names.map((n) => [n, `sites/${n}`]));
};
// Each on a port of its own, so an origin of its own.
export const builds = async (P, names) => {
  const at = await roots(P, names), out = {};
  for (const n of names) { const port = { dev: 4610, edge: 4611, foot: 4612, grain: 4613 }[n]; await serve({ port, name: n, root: at[n] }); if (P.adb) P.adb('reverse', `tcp:${port}`, `tcp:${port}`); out[n] = `http://localhost:${port}`; console.log(`${n}: at ${out[n]}`); }
  return out;
};
// The one that is meant to ship.
export const NEW = 'foot';
export const PAGES = { home: '/', about: '/about/', writeup: '/hackthebox/easy/busqueda/' };

export const strip = (P, OUT, S) => {
  const L = lab(P, OUT), { say } = L; let n = 0;
  // Both kinds of page read the theme from the same place in the origin's storage, so it is set there and the page asked for again.
  const visit = async (site, page, theme) => {
    const url = S[site] + PAGES[page]; await L.visit(url, 1200); if (page === 'home') return;
    if ((await P.js(() => document.documentElement.dataset.theme)) !== theme) { await P.js((t) => localStorage.setItem('starlight-theme', t), theme); await L.visit(url, 1200); }
    const is = await P.js(() => document.documentElement.dataset.theme); if (is !== theme) throw new Error(`${page} is ${is}, not ${theme}`);
  };
  const high = async () => Number((await L.state()).win.split('x')[1]);
  // The photograph first: asking for the corner takes a finger.
  const take = async (about) => {
    const file = `${String(++n).padStart(2, '0')}-${Object.values(about).join('-')}.png`; await P.shot(`${OUT}/${file}`); const s = await L.state(), c = await L.corner().catch((e) => { say('no corner: ' + e.message.slice(0, 120)); return null; });
    const colour = await P.js(() => getComputedStyle(document.body).backgroundColor), row = { file, ...about, y: s.y, win: s.win, lay: s.lay, corner: c && [c.x, c.y], colour };
    appendFileSync(`${OUT}/shots.jsonl`, JSON.stringify(row) + '\n'); say(`${file}: y ${s.y}, window ${s.win}, corner ${c ? `${c.x.toFixed(1)},${c.y.toFixed(1)}` : '?'}, ${colour}`); return row;
  };
  // By finger to about `y`, from above.
  const down = async (y) => { for (let k = 0; k < 14; k++) { const s = await L.state(), left = y - s.y; if (left < 40) return; await L.hand(Math.min(left, Number(s.win.split('x')[1]) * 0.55), 260, 160); } };
  const far = async () => { await P.js(() => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * 0.62, behavior: 'instant' })); await sleep(500); await L.hand(120, 260, 160); };
  // Every place on one page. `large` is the window's height with Safari's bar whole, as it is when a page has just come.
  const walk = async (about, places = ['top', 'little', '800', 'far', 'back']) => {
    await visit(about.site, about.page, about.theme); await sleep(700); if (P.tidy) await P.tidy(); const large = await high();
    for (const place of places) {
      if (place === 'little') await down(130); else if (place === '800') await down(800); else if (place === '400') await down(400); else if (place === 'far') await far(); else if (place === 'back') await L.bar('large', large);
      await sleep(place === 'top' ? 400 : 1100); await take({ ...about, place });
    }
  };
  return { L, visit, take, down, far, walk, high };
};
export { sleep };
