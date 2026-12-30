// The magnified page once more, its place read after the rig's own finger has moved it.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { magnified } from '../rig/test-magnified.mjs';
const OUT = process.env.OUT; await P.start(); const S = await sites(P, ['fix']);
console.log(JSON.stringify(await magnified(P, OUT, S.fix + '/hackthebox/easy/busqueda/', 'fix', { ends: ['tap', 'button', 'turn', 'double tap'] }))); process.exit();
