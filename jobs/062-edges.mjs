// The awkward cases with the rewritten B.
const { edges } = await import('../rig/test-edges.mjs'), { sites } = await import('../rig/sites.mjs'), P = await (process.env.PHONE === 'android' ? import('../rig/android.mjs') : import('../rig/ios.mjs'));
await P.start(); console.log(P.name); const S = await sites(P, ['b']);
await edges(P, process.env.OUT, S.b + '/hackthebox/easy/busqueda/', 'B');
process.exit();
