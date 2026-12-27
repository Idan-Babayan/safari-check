// Test 2 on the live sites, once each, bar small and bar large, again.
import { picture } from '../rig/test-picture.mjs';
const P = await (process.env.PHONE === 'android' ? import('../rig/android.mjs') : import('../rig/ios.mjs'));
await P.start(); console.log(P.name); const all = {};
for (const [n, o] of [['dev', 'https://dev.idanlab.pages.dev'], ['main', 'https://idanlab.dev']]) for (const bar of ['small', 'large'])
  try { all[`${n} ${bar}`] = await picture(P, process.env.OUT, `${o}/hackthebox/easy/busqueda/`, `${n}-${bar}`, { bar }); } catch (e) { console.log(`${n} ${bar} broke: ${e.stack}`); all[`${n} ${bar}`] = 'broke: ' + e.message; }
for (const [k, v] of Object.entries(all)) console.log(k, JSON.stringify(v));
process.exit();
