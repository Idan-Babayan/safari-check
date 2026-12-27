// Android: the session, the live sites, the recorder, where the page is on the screen.
import * as P from '../rig/android.mjs';
import { lab, sleep } from '../rig/steps.mjs';
import { writeFileSync } from 'node:fs';
const L = lab(P, process.env.OUT), { say } = L;
await P.start(say); say(P.name + `, density ${P.density}, screen ${P.screen.w.toFixed(0)}x${P.screen.h.toFixed(0)}`);
await L.shot('first');
for (const [n, url] of [['dev', 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/'], ['main', 'https://idanlab.dev/hackthebox/easy/busqueda/']]) {
  await P.open(url); await sleep(3000);
  say(`${n}: ` + JSON.stringify(await P.js('return { title: document.title, h1: document.querySelector("h1")?.textContent, pictures: document.querySelectorAll("starlight-image-zoom-zoomable img").length, gen: [...document.querySelectorAll("meta[name=generator]")].map((m) => m.content).join(", "), win: innerWidth + "x" + innerHeight, ua: navigator.userAgent }')));
  await L.shot(n);
}
await L.visit('https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/');
await L.corner(); writeFileSync(`${process.env.OUT}/source.xml`, await P.source());
const f = await L.film('scroll and pinch');
await L.bring('starlight-image-zoom-zoomable img', 0.45); await L.step('brought the picture up', async () => {});
await L.corner();
await L.step('tapped the picture', () => L.tap('starlight-image-zoom-zoomable img'));
const [x, y] = await L.screenOf(205, 380);
await L.step('pinched open', () => L.pinch(x, y, 70, 260));
await L.step('dragged up', () => L.drag(x, y + 100, x, y - 100));
await f.stop();
process.exit();
