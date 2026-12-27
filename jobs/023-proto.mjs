// Test 3 on the iPhones: prototype A shut by a tap, to see what it leaves, then prototype B every way.
if (!/^ios/.test(process.env.PHONE)) process.exit();
const { proto } = await import('../rig/test-proto.mjs'), { sites } = await import('../rig/sites.mjs'), P = await import('../rig/ios.mjs');
await P.start(); console.log(P.name);
const S = await sites(P, ['a', 'b']), page = '/hackthebox/easy/busqueda/', r = {};
r.A = await proto(P, process.env.OUT, S.a + page, 'A', { ends: ['tap'] });
r.B = await proto(P, process.env.OUT, S.b + page, 'B');
console.log(JSON.stringify(r)); process.exit();
