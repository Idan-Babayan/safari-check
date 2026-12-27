// The way to a page from a phone that never ran Chrome: its data is cleared, and the rig starts from nothing.
import { rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const adb = (...a) => execFileSync(`${process.env.ANDROID_HOME}/platform-tools/adb`, a, { encoding: 'utf8', timeout: 120000 });
rmSync('session.json', { force: true });
adb('shell', 'am', 'force-stop', 'com.android.chrome'); console.log('clear:', adb('shell', 'pm', 'clear', 'com.android.chrome').trim()); adb('shell', 'pm', 'grant', 'com.android.chrome', 'android.permission.POST_NOTIFICATIONS'); adb('shell', 'am', 'set-debug-app', '--persistent', 'com.android.chrome');
adb('shell', 'echo "chrome --no-default-browser-check --disable-features=NotificationPermissionVariant" > /data/local/tmp/chrome-command-line');
const P = (await import('../rig/phone.mjs')).default, { lab } = await import('../rig/steps.mjs'), { sites } = await import('../rig/sites.mjs'), { press } = await import('../rig/test-press.mjs'), { proto } = await import('../rig/test-proto.mjs'), { menu } = await import('../rig/test-menu.mjs');
const OUT = process.env.OUT, page = '/hackthebox/easy/busqueda/', t = Date.now();
await P.start(); console.log(`started after ${((Date.now() - t) / 1000).toFixed(0)}s`); const S = await sites(P, ['dev', 'fix']), L = lab(P, OUT);
await L.visit(S.fix + page); await L.shot('first page');
const a = await press(P, OUT, { today: S.dev + page, fix: S.fix + page }, { rounds: 1 }); console.log(a.s);
const b = await proto(P, OUT, S.fix + page, 'fix', { film: false }); console.log(`proto: ${b.good} passed, ${b.bad} failed`);
await P.end().catch(() => {}); process.exit(0);
