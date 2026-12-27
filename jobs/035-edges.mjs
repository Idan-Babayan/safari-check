// The awkward cases, on today's build and on prototype B, both served here.
const { edges } = await import('../rig/test-edges.mjs'), { sites } = await import('../rig/sites.mjs'), P = await (process.env.PHONE === 'android' ? import('../rig/android.mjs') : import('../rig/ios.mjs'));
await P.start(); console.log(P.name); const S = await sites(P, ['dev', 'b']), page = '/hackthebox/easy/busqueda/';
for (const b of ['dev', 'b']) await edges(P, process.env.OUT, S[b] + page, b === 'b' ? 'B' : 'today', { only: /magnified|turned|bar tapped|slow|long|swipe|lifted|pinched in/ });
process.exit();
