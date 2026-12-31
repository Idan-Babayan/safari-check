// The new test of the search on the fix as a build writes it, then on dev as it is, which has to fail it.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { search } from '../rig/test-search.mjs';
process.env.CALM ??= '45'; await P.start(); const S = await sites(P, ['still', 'dev']), at = (o) => `${o}/hackthebox/easy/busqueda/`;
let t = Date.now(), r = await search(P, process.env.OUT, at(S.still), { label: 'fix, ' }); console.log(`RESULT fix ${JSON.stringify(r)} after ${((Date.now() - t) / 60000).toFixed(1)} min`);
t = Date.now(); r = await search(P, process.env.OUT, at(S.dev), { label: 'dev, ', ways: ['upright'], only: /from (0|1500), bar|tapped again/ }); console.log(`RESULT dev ${JSON.stringify(r)} after ${((Date.now() - t) / 60000).toFixed(1)} min`); process.exit();
