// The first job again, on the phone whose Mac took too long to settle for it: dev as it is, in the tab layout a new phone has.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { tabs } from '../rig/settings.mjs';
import { builds, strip } from '../rig/strip.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT, await builds(P, ['dev'])), { say } = T.L, at = { site: 'dev', layout: 'compact', way: 'upright' };
await tabs('Compact', say, OUT); T.L.forget();
for (const [page, theme, places] of [['home', 'dark'], ['about', 'light'], ['about', 'dark'], ['writeup', 'light', ['800', 'back']], ['writeup', 'dark', ['800', 'back']]]) try { await T.walk({ ...at, page, theme }, places); } catch (e) { say(`BROKE ${page} ${theme}: ${e.stack.slice(0, 500)}`); await T.L.shot('broke'); }
process.exit();
