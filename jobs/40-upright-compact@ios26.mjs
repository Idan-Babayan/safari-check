// Upright in the tab layout a new phone has: dev at every place, production at two for comparison.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { THREE, strip } from '../rig/strip.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT), { say } = T.L; await P.turn('upright'); T.L.forget();
for (const [site, places] of [['dev', ['top', 'little', '800', 'far', 'back']], ['main', ['top', '800']]]) for (const [page, theme] of THREE) await T.safely(`${site} ${page} ${theme}`, () => T.walk({ site, layout: 'compact', way: 'upright', page, theme }, places));
say('RESULT this job is through'); process.exit();
