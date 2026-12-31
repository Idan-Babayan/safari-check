// dev beside the change with the phone held sideways, both ways round, in the Top layout, and once turned back upright.
import P from '../rig/phone.mjs';
import { NEW, builds, sleep, strip } from '../rig/strip.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT, await builds(P, ['dev', NEW])), { L } = T, { say } = L;
for (const way of ['left', 'right']) for (const site of ['dev', NEW]) for (const [page, theme] of [['home', 'dark'], ['about', 'light'], ['about', 'dark']]) try { await L.face(way); await T.walk({ site, layout: 'top', way, page, theme }, ['top', '400', 'back']); } catch (e) { say(`BROKE ${way} ${site} ${page} ${theme}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
try { await L.face('upright'); await sleep(1500); await T.take({ site: NEW, layout: 'top', way: 'upright', page: 'about', theme: 'dark', place: 'turned-back' }); } catch (e) { say(`BROKE turned back: ${e.message.slice(0, 300)}`); }
await P.turn('upright').catch(() => {}); process.exit();
