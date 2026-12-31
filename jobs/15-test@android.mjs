// The new test of the search, on the fix, on Android.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { search } from '../rig/test-search.mjs';
P.adb('shell', 'settings', 'put', 'secure', 'show_ime_with_hard_keyboard', '1');
await P.start(); const S = await sites(P, ['sc']); const t = Date.now(), r = await search(P, process.env.OUT, `${S.sc}/hackthebox/easy/busqueda/`, { label: 'fix, ' }); console.log(`RESULT ${JSON.stringify(r)} after ${((Date.now() - t) / 60000).toFixed(1)} min`); process.exit();
