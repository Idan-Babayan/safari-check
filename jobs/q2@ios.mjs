// Can this simulator show Safari's own menu for a picture at all? A bare page with a picture and a link, and the writeup, each pressed in three ways.
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import P from '../rig/phone.mjs';
import { lab, sleep } from '../rig/steps.mjs';
import { sites } from '../rig/sites.mjs';
const OUT = process.env.OUT, IMG = 'starlight-image-zoom-zoomable img';
await P.start(); const S = await sites(P, ['dev', 'fix']), L = lab(P, OUT), { say } = L;
const shot = readFileSync('sites/dev/og.jpg');
createServer((q, r) => { if (q.url.startsWith('/og')) { r.setHeader('content-type', 'image/jpeg'); r.end(shot); return; } r.setHeader('content-type', 'text/html'); r.end('<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:20px;font:20px system-ui"><p>A bare page.</p><img src="/og.jpg" alt="card" style="width:100%"><p style="margin-top:60px"><a href="https://idanlab.dev/about/">A link to About</a></p>'); }).listen(4666, '127.0.0.1');
const labels = async () => { const ids = await P.find('predicate string', "type IN {'XCUIElementTypeButton', 'XCUIElementTypeMenuItem', 'XCUIElementTypeCell'} AND label != ''"); const l = []; for (const id of ids.slice(0, 40)) l.push(await P.native('GET', `/element/${id}/attribute/label`).catch(() => '?')); return l; };
const ways = {
  'a finger held': (x, y) => P.fingers([[0, x, y], [2500, x, y]]),
  'touchAndHold': (x, y) => P.native('POST', '/wda/touchAndHold', { x, y, duration: 2.5 }),
  'forceTouch': (x, y) => P.native('POST', '/wda/forceTouch', { x, y, pressure: 1, duration: 1.5 }),
};
const targets = { 'bare picture': ['http://localhost:4666/', 'img'], 'bare link': ['http://localhost:4666/', 'a'], 'the writeup\'s picture': [S.dev + '/hackthebox/easy/busqueda/', IMG], 'a link of the writeup': [S.dev + '/hackthebox/easy/busqueda/', '.sl-markdown-content a[href^="http"]'] };
for (const [t, [url, sel]] of Object.entries(targets)) for (const [w, f] of Object.entries(ways)) {
  L.tagged(`${t}, ${w}: `);
  try {
    await L.visit(url); await P.js((q) => { document.querySelector(q).scrollIntoView({ block: 'center', behavior: 'instant' }); }, sel); await sleep(700); L.forget(); await L.corner();
    const b = await L.box(sel), [x, y] = await L.screenOf(b.x + b.w * 0.3, b.y + b.h * 0.5), before = await labels(); await f(x, y).catch((e) => say('       refused: ' + e.message.slice(0, 160))); await sleep(1800); await L.shot('after');
    const now = (await labels()).filter((v) => !before.includes(v)); say(`HOLD ${t}, ${w}: new on the screen ${now.length ? now.join(' | ') : 'nothing'}`); if (now.length) { await P.fingers([[0, 200, 90], [70, 200, 90]]); await sleep(1500); }
  } catch (e) { say(`BROKE ${t}, ${w}: ${e.message.slice(0, 200)}`); }
}
process.exit(0);
