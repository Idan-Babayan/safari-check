// Chrome with its first run gone through, as on a person's phone: does a long press on a picture bring its menu now?
import P from '../rig/phone.mjs';
import { lab, sleep } from '../rig/steps.mjs';
import { sites } from '../rig/sites.mjs';
import { press } from '../rig/test-press.mjs';
import { writeFileSync } from 'node:fs';
const OUT = process.env.OUT, page = '/hackthebox/easy/busqueda/';
await P.start(); const S = await sites(P, ['dev', 'fix']), L = lab(P, OUT), { say } = L;
P.adb('shell', 'echo "chrome --no-default-browser-check --disable-features=NotificationPermissionVariant" > /data/local/tmp/chrome-command-line');
P.adb('shell', 'am', 'force-stop', 'com.android.chrome'); await sleep(1500);
P.adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', S.dev + page, 'com.android.chrome'); await sleep(6000);
const WORDS = ['Use without an account', 'Stay signed out', 'Accept & continue', 'No thanks', 'No, thanks', 'Not now', 'Got it', 'Skip', 'Continue', 'More'];
for (let i = 0; i < 9; i++) {
  await L.shot(`first run ${i}`); const text = [...(await P.source()).matchAll(/ text="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')); say(`screen ${i}: ${text.slice(0, 14).join(' | ').slice(0, 300)}`);
  const word = WORDS.find((w) => text.includes(w)); if (!word) { if (i > 1) break; await sleep(4000); continue; }
  const [id] = await P.find('xpath', `//*[@text="${word.replace('&', '&amp;')}"]`).catch(() => []); if (!id) { say('could not find ' + word); break; }
  const r = await P.rect(id); await P.fingers([[0, r.x + r.width / 2, r.y + r.height / 2], [70, r.x + r.width / 2, r.y + r.height / 2]]); say(`pressed "${word}"`); await sleep(3500);
}
const a = await press(P, OUT, { today: S.dev + page, fix: S.fix + page }); say(a.s);
writeFileSync(`${OUT}/last.xml`, await P.source()); await P.end().catch(() => {}); process.exit(0);
