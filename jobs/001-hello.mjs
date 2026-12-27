// Does it all work: the session, the live sites, the recorder, a pinch.
if (process.env.PHONE === 'android') process.exit();
import * as P from '../rig/ios.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const OUT = process.env.OUT, t0 = Date.now(), say = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s ${s}`), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rec = readFileSync('rig/recorder.js', 'utf8');
await P.start(say);
say(P.name);
await P.shot(`${OUT}/00-first.png`);
for (const [n, url] of [['dev', 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/'], ['main', 'https://idanlab.dev/hackthebox/easy/busqueda/']]) {
  await P.open(url); await sleep(6000);
  say(`${n}: ${JSON.stringify(await P.js('return { title: document.title, h1: document.querySelector("h1") && document.querySelector("h1").textContent, pictures: document.querySelectorAll("starlight-image-zoom-zoomable img").length, gen: [...document.querySelectorAll("meta[name=generator]")].map((m) => m.content).join(", "), win: innerWidth + "x" + innerHeight, ua: navigator.userAgent }'))}`);
  await P.shot(`${OUT}/01-${n}.png`);
}
say('recorder: ' + await P.js(`return (${rec})`));
await P.native('GET', '/window/rect').then((v) => say('window ' + JSON.stringify(v)), (e) => say(e.message));
const t = Date.now(); writeFileSync(`${OUT}/source.txt`, await P.source()); say(`source took ${Date.now() - t}ms`);
const film = await P.film(`${OUT}/pinch.mp4`);
await P.js(`document.querySelector('starlight-image-zoom-zoomable img').scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(1500);
const box = await P.js(`return __rec.box(document.querySelector('starlight-image-zoom-zoomable img'))`); say('picture ' + JSON.stringify(box));
await P.shot(`${OUT}/02-before.png`);
await P.fingers([[0, box.x + box.w / 2, box.y + box.h / 2 + 62], [90, box.x + box.w / 2, box.y + box.h / 2 + 62]]); await sleep(1500);
say('tapped ' + JSON.stringify(await P.js('return __rec.state()'))); await P.shot(`${OUT}/03-open.png`);
await P.fingers([[0, 201, 400], [120, 201, 400], [900, 201, 250]], [[0, 201, 470], [120, 201, 470], [900, 201, 620]]); await sleep(1500);
say('pinched ' + JSON.stringify(await P.js('return __rec.state()'))); await P.shot(`${OUT}/04-pinched.png`);
await P.fingers([[0, 200, 500], [80, 200, 500], [500, 200, 300]]); await sleep(1500);
say('dragged up ' + JSON.stringify(await P.js('return __rec.state()'))); await P.shot(`${OUT}/05-dragged.png`);
await film.stop();
for (const l of await P.js('return __rec.take()')) console.log(JSON.stringify(l));
