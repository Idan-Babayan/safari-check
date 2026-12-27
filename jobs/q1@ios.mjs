// A long press on an empty part of the picture, on today's site and with the fix put in: does Safari offer its menu? Filmed, because a menu may come and go.
import P from '../rig/phone.mjs';
import { lab } from '../rig/steps.mjs';
import { sites } from '../rig/sites.mjs';
import { press } from '../rig/test-press.mjs';
const OUT = process.env.OUT, page = '/hackthebox/easy/busqueda/';
await P.start(); const S = await sites(P, ['dev', 'fix']), L = lab(P, OUT); L.tagged('press ');
const f = await L.film('film'); const a = await press(P, OUT, { today: S.dev + page, fix: S.fix + page }); await f.stop();
console.log(`${a.good} passed, ${a.bad} failed. ${a.says}`); process.exit(0);
