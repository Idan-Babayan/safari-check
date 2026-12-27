// Test 3, the last word: every way to shut the picture, upright and sideways, bar small and large, with the B that is recommended.
const { proto } = await import('../rig/test-proto.mjs'), { sites } = await import('../rig/sites.mjs'), P = await (process.env.PHONE === 'android' ? import('../rig/android.mjs') : import('../rig/ios.mjs'));
await P.start(); console.log(P.name);
const S = await sites(P, ['b']), url = S.b + '/hackthebox/easy/busqueda/', r = {};
r.small = await proto(P, process.env.OUT, url, 'B', process.env.PHONE === 'android' ? {} : { ends: ['tap', 'button', 'turn', 'double tap'] });
r.large = await proto(P, process.env.OUT, url, 'B', { bar: 'large', ends: ['tap', 'button'], film: false });
r.side = await proto(P, process.env.OUT, url, 'B', { ways: ['left', 'right'], ends: ['tap', 'button', 'turn'] });
console.log(JSON.stringify(r)); process.exit();
