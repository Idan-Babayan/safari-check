// The slow Android phone on which the picture opened off the screen: the dialog that follows, and no touch-action outside Safari.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { magnified } from '../rig/test-magnified.mjs';
import { closePicture, openPicture } from '../rig/test-open-picture.mjs';
import { busy } from '../rig/test-busy.mjs';
const OUT = process.env.OUT, r = {}; await P.start(); console.log(P.name);
const S = await sites(P, ['fix', 'dev']), at = (n) => S[n] + '/hackthebox/easy/busqueda/';
r.magnified = await magnified(P, OUT, at('fix'), 'fix'); r.sideways = await magnified(P, OUT, at('fix'), 'fix', { ways: ['left'], ends: ['tap', 'button', 'turn'] });
for (let i = 0; i < 3; i++) r['shut' + i] = await closePicture(P, OUT, at('fix'), 'fix');
r.busy = await busy(P, OUT, at('fix'), 'fix'); r.own = await openPicture(P, OUT, at('fix'), 'fix', { film: false });
// What is on dev now, for the comparison.
r.devMagnified = await magnified(P, OUT, at('dev'), 'dev', { ends: ['button', 'Escape'] }); r.devShut = await closePicture(P, OUT, at('dev'), 'dev');
console.log(JSON.stringify(r)); process.exit();
