// The light lab: Safari alone in the phone, with no agent and no inspector, because GitHub's Macs hang under those. simctl opens the first page, takes the pictures and films. The page itself scrolls,
// presses and says where it is, when our server tells it to (rig/light-page.js). The phone is turned by the library that Appium turns it with. Nothing here can put a finger on the glass, so Safari's
// bars stay as they are when a page has just come.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { loadavg } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { serve } from './serve.mjs';
import { NEW, PAGES, roots } from './strip.mjs';
export { NEW };
const PORT = { dev: 4630, foot: 4632 }, STYLE = { compact: 0, bottom: 1, top: 2 }, SAFARI = 'com.apple.mobilesafari', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now(), say = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s ${s}`);
const info = existsSync('phone.json') ? JSON.parse(readFileSync('phone.json', 'utf8')) : { id: 'none', ios: '0' };
const sim = (...a) => execFileSync('xcrun', ['simctl', ...a], { encoding: 'utf8', timeout: 180000, maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] });
export const phone = {
  open: (url) => { try { sim('openurl', info.id, url); } catch (e) { say('openurl: ' + String(e.stderr || e.message).slice(0, 140).trim()); } },
  shot: (file) => sim('io', info.id, 'screenshot', '--type=png', file),
  restart: async (layout) => { try { sim('terminate', info.id, SAFARI); } catch {} if (layout) sim('spawn', info.id, 'defaults', 'write', SAFARI, 'PreferredCapsuleLayoutStyle', '-int', String(STYLE[layout])); await sleep(1500); sim('launch', info.id, SAFARI); await sleep(4000); },
  turn: async (to) => { const at = resolve('appium/node_modules/appium-xcuitest-driver/node_modules/appium-ios-simulator/build/lib/index.js'), { getSimulator } = await import(pathToFileURL(at).href); await (await getSimulator(info.id)).setOrientation(to); },
};
// The rows of a photograph that are the marker's own colour, in points: the first is where the page begins.
const marked = (file, wide) => {
  const bmp = file.replace(/png$/, 'bmp'); execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', bmp], { stdio: 'pipe', timeout: 60000 }); const b = readFileSync(bmp); rmSync(bmp);
  const at = b.readUInt32LE(10), W = b.readInt32LE(18), h = b.readInt32LE(22), H = Math.abs(h), n = b.readUInt16LE(28) / 8, row = Math.ceil((W * n) / 4) * 4, k = W / (wide ? 874 : 402), hit = (x, y) => { const i = at + (h > 0 ? H - 1 - y : y) * row + x * n; return b[i] > 190 && b[i + 1] < 90 && b[i + 2] > 190; };
  for (let y = 0; y < H; y++) { let c = 0; for (let x = 0; x < W; x += 6) c += hit(x, y); if (c > W / 6 / 2) { let a = 0; while (a < W && !hit(a, y + 2)) a++; return { x: a / k, y: y / k, W, H }; } } return null;
};
export const light = async (OUT, names = ['dev', NEW]) => {
  const at = await roots({}, names), heard = []; let cmd = null, n = 0, live = null, shots = 0;
  for (const name of names) {
    const port = PORT[name], inner = port + 100; await serve({ port: inner, name, root: at[name], files: ['light-page.js'] });
    await new Promise((ok) => createServer(async (q, r) => {
      const u = new URL(q.url, 'http://x');
      if (u.pathname === '/__go') { r.setHeader('content-type', 'text/html'); r.setHeader('cache-control', 'no-store'); r.end(`<!doctype html><meta charset="utf-8"><title>on its way</title><script>localStorage.setItem('starlight-theme', ${JSON.stringify(u.searchParams.get('theme'))}); location.replace(${JSON.stringify(u.searchParams.get('to'))});</script>`); return; }
      if (u.pathname === '/__next') { r.setHeader('content-type', 'application/json'); r.setHeader('cache-control', 'no-store'); const c = cmd?.port === port && cmd.id === u.searchParams.get('id') ? cmd : null; if (c) cmd = null; r.end(JSON.stringify(c ?? {})); return; }
      if (u.pathname === '/__say') { let b = ''; for await (const c of q) b += c; r.statusCode = 204; r.end(); try { heard.push({ port, ...JSON.parse(b) }); } catch {} return; }
      const p = request({ host: '127.0.0.1', port: inner, path: q.url, method: q.method, headers: q.headers }, (a) => { r.writeHead(a.statusCode, a.headers); a.pipe(r); }); p.on('error', () => { r.statusCode = 502; r.end(); }); q.pipe(p);
    }).listen(port, '127.0.0.1', ok));
  }
  const hear = async (is, from, ms) => { const t = Date.now(); while (Date.now() - t < ms) { for (let i = from; i < heard.length; i++) if (is(heard[i])) return heard[i]; await sleep(100); } return null; };
  const tell = async (c, ms = 90000) => { if (!live) throw new Error('no page listens'); const from = heard.length, want = ++n; cmd = { n: want, port: live.port, id: live.id, ...c }; const r = await hear((l) => l.n === want, from, ms); if (!r || r.error) throw new Error(`${c.do}: ${r?.error ?? 'the page does not answer'}`); return r; };
  // A page that listens is told where to go, so that Safari keeps to one tab. The first is opened from outside, and so is one that does not come.
  const visit = async (site, page, theme) => {
    const port = PORT[site], url = `http://localhost:${port}/__go?theme=${theme}&to=${encodeURIComponent(PAGES[page])}`;
    for (let k = 0; k < 4; k++) {
      const from = heard.length; if (live && !k) cmd = { n: ++n, port: live.port, id: live.id, do: 'go', url }; else phone.open(url);
      const r = await hear((l) => l.ready && l.port === port && new URL(l.url).pathname === PAGES[page], from, 75000); if (!r) { say(`${site} ${page} has not come: asked for again`); live = null; continue; }
      live = { port, id: r.id }; if (page !== 'home' && r.theme !== theme) throw new Error(`${page} is ${r.theme}, not ${theme}`); say(`at ${site} ${page} ${theme}: y ${r.y}, window ${r.win}, ${r.turned}, edge ${r.edge}, a finger 4px down meets ${r.tapped}`); return r;
    } throw new Error(`${site} ${page} never came`);
  };
  let corner = null;
  const find = async (label) => { await tell({ do: 'mark', on: true }); await sleep(500); const f = `${OUT}/marker-${label}.png`; phone.shot(f); const s = await tell({ do: 'mark', on: false }); const [w, h] = s.win.split('x').map(Number); corner = marked(f, w > h); say(`marker ${label}: the page begins at ${corner ? `${corner.x.toFixed(1)},${corner.y.toFixed(1)}` : '?'} (window ${s.win}, picture ${corner?.W}x${corner?.H})`); await sleep(300); return corner; };
  const take = async (about) => { const s = await tell({ do: 'state', rest: 250 }); await sleep(350); const file = `${String(++shots).padStart(2, '0')}-${Object.values(about).join('-')}.png`; phone.shot(`${OUT}/${file}`); const row = { file, ...about, y: s.y, win: s.win, lay: s.lay, corner: corner && [corner.x, corner.y], colour: s.colour, light: true }; appendFileSync(`${OUT}/shots.jsonl`, JSON.stringify(row) + '\n'); say(`${file}: y ${s.y}, window ${s.win}, ${s.turned}, a finger 4px down meets ${s.tapped}`); return row; };
  const turn = async (way) => { await phone.turn({ upright: 'portrait', left: 'landscape-left', right: 'landscape-right' }[way]); for (let i = 0; i < 12; i++) { await sleep(1500); const s = await tell({ do: 'state' }), [w, h] = s.win.split('x').map(Number); if ((way === 'upright') === (h > w)) { say(`turned ${way}: window ${s.win}, ${s.turned}`); await sleep(1500); return s; } } throw new Error(`the page did not turn ${way}`); };
  const go = { top: { do: 'scroll', y: 0 }, little: { do: 'scroll', y: 130 }, 400: { do: 'scroll', y: 400 }, 800: { do: 'scroll', y: 800 }, far: { do: 'part', part: 0.62 }, foot: { do: 'part', part: 1 } };
  const walk = async (about, places) => { await visit(about.site, about.page, about.theme); await sleep(500); await find([about.site, about.layout, about.way, about.page, about.theme].join('-')); for (const place of places) { await tell(go[place]); await sleep(700); await take({ ...about, place }); } };
  const safely = async (what, f) => { try { await f(); } catch (e) { say(`BROKE ${what}: ${e.stack.slice(0, 400)}`); try { phone.shot(`${OUT}/broke-${String(++shots).padStart(2, '0')}.png`); } catch {} } };
  const restart = async (layout) => { live = null; cmd = null; await phone.restart(layout); say(`Safari anew${layout ? `, its tabs ${layout}` : ''}`); };
  return { say, visit, tell, find, take, turn, walk, safely, restart, info, load: () => loadavg()[0].toFixed(0), corner: () => corner };
};
export const THREE = [['home', 'dark'], ['about', 'light'], ['about', 'dark']];
// The jobs of the light lab are done by the phones whose heavy ones they stand in for.
export const mine = (kind) => { const only = process.env.ONLY; return !only || only === '.' || (kind === 'sideways' ? /4\[/ : /5/).test(only); };
export { sleep };
