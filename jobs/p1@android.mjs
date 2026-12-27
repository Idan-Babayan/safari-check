// Why does Chrome draw no menu for a long press here? The same press, made in several ways, on the writeup's own picture and on a bare picture.
import P from '../rig/phone.mjs';
import { lab, sleep } from '../rig/steps.mjs';
import { sites } from '../rig/sites.mjs';
import { writeFileSync } from 'node:fs';
const OUT = process.env.OUT, page = '/hackthebox/easy/busqueda/', IMG = 'starlight-image-zoom-zoomable img';
await P.start(); const S = await sites(P, ['dev']), L = lab(P, OUT), { say } = L, d = P.density;
const rows = async () => [...(await P.source()).matchAll(/<[^>]*com\.android\.chrome:id\/[^>]*>/g)].map((m) => `${/resource-id="[^"]*id\/([^"]*)"/.exec(m[0])?.[1]}=${/ text="([^"]*)"/.exec(m[0])?.[1]}`).filter((r) => /menu|context|row|title|header/i.test(r));
const windows = () => P.adb('shell', 'dumpsys', 'window', 'windows').split('\n').filter((l) => /Window #|mCurrentFocus|mFocusedWindow/.test(l)).map((l) => l.trim().slice(0, 120)).join(' ; ');
const ways = {
  'by Appium, 3.5s': async (x, y) => P.fingers([[0, x, y], [3500, x, y]]),
  'by adb input swipe, 3s': async (x, y) => { const X = String(Math.round(x * d)), Y = String(Math.round(y * d)); P.adb('shell', 'input', 'swipe', X, Y, X, Y, '3000'); },
  'by adb motionevent down, up 3s later': async (x, y) => { const X = String(Math.round(x * d)), Y = String(Math.round(y * d)); P.adb('shell', 'input', 'motionevent', 'DOWN', X, Y); await sleep(1500); await L.shot('motionevent, still down'); say('       windows ' + windows()); await sleep(1500); P.adb('shell', 'input', 'motionevent', 'UP', X, Y); },
};
for (const [name, f] of Object.entries(ways)) {
  L.tagged(`${name}: `); await L.face('upright'); await L.visit(S.dev + page); await L.bring(IMG, 0.45); await L.corner();
  await P.js(() => { window.__m = []; document.addEventListener('contextmenu', (e) => setTimeout(() => window.__m.push(e.target.tagName + (e.defaultPrevented ? ' prevented' : ''))), true); });
  const b = await L.box(IMG), [x, y] = await L.screenOf(b.x + b.w / 2, b.y + b.h / 2); P.adb('logcat', '-c'); await f(x, y); await sleep(1200); await L.shot('after');
  say(`${name}: page ${JSON.stringify(await P.js('return window.__m').catch((e) => e.message))}, rows ${JSON.stringify(await rows())}`); say('       windows ' + windows());
  writeFileSync(`${OUT}/logcat-${name.replace(/\W+/g, '-')}.txt`, P.adb('logcat', '-d', '-t', '1500')); await P.back(); await sleep(900);
}
await P.end().catch(() => {}); process.exit(0);
