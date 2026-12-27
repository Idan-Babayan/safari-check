// Test 3 on Android: prototype A shut by a tap, to see what it leaves, then prototype B every way, upright and sideways.
import { proto } from '../rig/test-proto.mjs';
import { sites } from '../rig/sites.mjs';
const P = await import('../rig/android.mjs');
await P.start(); console.log(P.name);
const S = await sites(P, ['a', 'b']), page = '/hackthebox/easy/busqueda/';
const r = {}; r.A = await proto(P, process.env.OUT, S.a + page, 'A', { ends: ['tap'] });
r.B = await proto(P, process.env.OUT, S.b + page, 'B');
r.Bside = await proto(P, process.env.OUT, S.b + page, 'B', { ways: ['left', 'right'], ends: ['tap', 'button', 'turn'] });
console.log(JSON.stringify(r)); process.exit();
