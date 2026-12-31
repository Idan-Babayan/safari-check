// The change, in the layout a new phone has, before anything opens Settings, where two Macs with iOS 26 froze.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { NEW, builds, strip } from '../rig/strip.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT, await builds(P, [NEW])), { say } = T.L, at = { site: NEW, layout: 'compact', way: 'upright' };
await P.turn('upright'); T.L.forget();
for (const [page, theme] of [['home', 'dark'], ['about', 'light'], ['about', 'dark']]) try { await T.walk({ ...at, page, theme }); } catch (e) { say(`BROKE ${page} ${theme}: ${e.stack.slice(0, 500)}`); await T.L.shot('broke'); }
process.exit();
