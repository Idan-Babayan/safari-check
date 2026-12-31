// A trial beside the change: the film grain faded over the last 1rem of the foot, where it ends in an even line of some 3 levels in dark. The top of Home and About, in the layout the jobs before left.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { builds, strip } from '../rig/strip.mjs';
const OUT = process.env.OUT; process.env.CALM ??= '30'; await P.start(); const T = strip(P, OUT, await builds(P, ['grain'])), { say } = T.L; await P.turn('upright');
for (const [page, theme] of [['home', 'dark'], ['about', 'dark'], ['about', 'light']]) try { await T.walk({ site: 'grain', layout: 'top', way: 'upright', page, theme }, ['top']); } catch (e) { say(`BROKE ${page} ${theme}: ${e.stack.slice(0, 500)}`); await T.L.shot('broke'); }
process.exit();
