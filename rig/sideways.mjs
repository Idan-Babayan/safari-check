// dev beside the change with the phone held sideways one way round, in the Top layout, and then turned back upright. On iOS 26 in the layout a new phone has: opening Settings froze two Macs there.
import P from './phone.mjs';
import { NEW, builds, sleep, strip } from './strip.mjs';
export const sideways = async (way, top = false) => {
  process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT, await builds(P, ['dev', NEW])), { L } = T, { say } = L; await P.turn('upright'); const layout = P.info.ios.startsWith('26') && !top ? 'compact' : 'top'; if (layout === 'top') await (await import(P.info.ios.startsWith('26') ? './layout.mjs' : './settings.mjs')).tabs('Top', say, OUT); L.forget();
  for (const site of [NEW, 'dev']) for (const [page, theme] of [['home', 'dark'], ['about', 'light'], ['about', 'dark']]) try { await L.face(way); await T.walk({ site, layout, way, page, theme }, ['top', '400', 'back']); } catch (e) { say(`BROKE ${way} ${site} ${page} ${theme}: ${e.stack.slice(0, 400)}`); await L.shot('broke'); }
  try { await T.visit(NEW, 'about', 'light'); await T.down(400); await L.face('upright'); await sleep(1500); await T.take({ site: NEW, layout, way: 'upright', page: 'about', theme: 'light', place: `turned-back-from-${way}` }); } catch (e) { say(`BROKE turned back: ${e.message.slice(0, 300)}`); }
  await P.turn('upright').catch(() => {});
};
