// How Safari's page in the Settings app is built on iOS 27, around the tab layouts.
import { writeFileSync } from 'node:fs';
import * as P from '../rig/ios.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), say = console.log; await P.start(say); await P.front('com.apple.Preferences');
await P.native('POST', '/wda/apps/activate', { bundleId: 'com.apple.Preferences' }); await sleep(3500); await P.shot(`${OUT}/0.png`);
for (let i = 1; i < 9; i++) {
  const l = []; for (const id of await P.find('predicate string', "label IN {'Compact', 'Bottom', 'Top', 'Single Tab', 'Tab Bar', 'Tabs'} OR label BEGINSWITH 'Top,' OR label BEGINSWITH 'Bottom,' OR label BEGINSWITH 'Compact,'").catch(() => [])) { const r = await P.rect(id).catch(() => null), t = await P.native('GET', `/element/${id}/attribute/type`).catch(() => '?'), n = await P.native('GET', `/element/${id}/attribute/label`).catch(() => '?'), v = await P.native('GET', `/element/${id}/attribute/value`).catch(() => '?'); l.push(`${t} ${n} (${v}) ${r ? [r.x, r.y, r.width, r.height].join(' ') : '-'}`); }
  say(`screen ${i}: ${l.join(' | ') || 'none'}`); await P.shot(`${OUT}/${i}.png`); if (i === 3 || i === 5) writeFileSync(`${OUT}/tree-${i}.txt`, String(await P.source().catch((e) => e.message)).slice(0, 400000));
  await P.fingers([[0, 200, 660], [40, 200, 660], [340, 200, 300], [600, 200, 300]]); await sleep(900);
}
await P.front(null); await P.native('POST', '/wda/apps/activate', { bundleId: 'com.apple.mobilesafari' }); await sleep(2500); await P.awake(say); process.exit();
