// A first look at the change, in the tab layout the job before left Safari in: Home and About in both themes, scrolled, and Home and About at the top.
import '../rig/second.mjs';
import P from '../rig/phone.mjs';
import { NEW, builds, strip } from '../rig/strip.mjs';
const OUT = process.env.OUT; process.env.CALM ??= '30'; await P.start(); const T = strip(P, OUT, await builds(P, [NEW])), { say } = T.L, at = { site: NEW, layout: process.env.GITHUB_RUN_ID === '52982646086' ? 'compact' : 'top', way: 'upright' };
for (const [page, theme] of [['home', 'dark'], ['about', 'light'], ['about', 'dark']]) try { await T.walk({ ...at, page, theme }, ['top', '800', 'back']); } catch (e) { say(`BROKE ${page} ${theme}: ${e.stack.slice(0, 500)}`); await T.L.shot('broke'); }
process.exit();
