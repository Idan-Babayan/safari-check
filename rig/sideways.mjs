// dev beside production with the phone held sideways one way round, and then turned back upright.
import P from './phone.mjs';
import { THREE, sleep, strip } from './strip.mjs';
export const sideways = async (way, layout) => {
  process.env.CALM ??= '30'; const OUT = process.env.OUT; await P.start(); const T = strip(P, OUT), { L } = T, { say } = L; await P.turn('upright');
  if (layout !== 'compact') await (await import('./layout.mjs')).tabs('Top', say); L.forget();
  for (const site of ['dev', 'main']) for (const [page, theme] of THREE) await T.safely(`${way} ${site} ${page} ${theme}`, async () => { await L.face(way); await T.walk({ site, layout, way, page, theme }, ['top', '400', 'back']); });
  await T.safely('turned back', async () => { await T.visit('dev', 'about', 'light'); await T.down(400); await L.face('upright'); await sleep(1500); await T.take({ site: 'dev', layout, way: 'upright', page: 'about', theme: 'light', place: `turned-back-from-${way}` }); });
  await P.turn('upright').catch(() => {}); say('RESULT this job is through');
};
