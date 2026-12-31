// The phone held sideways, both ways round, in the tab layout a new phone has: the change beside dev, and a writeup for the strip as it should be. The light lab, with no agent in the phone.
import { NEW, THREE, light, mine } from '../rig/light.mjs';
if (!mine('sideways')) { console.log('left to another phone'); process.exit(); }
const L = await light(process.env.OUT), layout = 'compact'; await L.safely('the first page', () => L.visit(NEW, 'home', 'dark'));
for (const way of ['left', 'right']) {
  await L.safely(`turning ${way}`, () => L.turn(way));
  for (const site of [NEW, 'dev']) for (const [page, theme] of THREE) await L.safely(`${way} ${site} ${page} ${theme}`, () => L.walk({ site, layout, way, page, theme }, ['top', '400', 'far']));
  for (const theme of ['light', 'dark']) await L.safely(`${way} writeup ${theme}`, () => L.walk({ site: 'dev', layout, way, page: 'writeup', theme }, ['400']));
  await L.safely(`turning back from ${way}`, async () => { await L.visit(NEW, 'about', 'light'); await L.tell({ do: 'scroll', y: 400 }); await L.turn('upright'); await L.find(`back-from-${way}`); await L.take({ site: NEW, layout, way: 'upright', page: 'about', theme: 'light', place: `turned-back-from-${way}` }); });
}
L.say('RESULT the light sideways job is through'); process.exit();
