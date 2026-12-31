// The change upright, with Safari's bar whole, in its three tab layouts one after the other. The layout is written where Safari keeps it, and the page's corner says whether Safari obeyed.
// The light lab, with no agent in the phone.
import { NEW, THREE, light, mine } from '../rig/light.mjs';
if (!mine('upright')) { console.log('left to another phone'); process.exit(); }
const L = await light(process.env.OUT); await L.safely('upright', async () => { await L.visit(NEW, 'home', 'dark'); await L.turn('upright'); });
for (const layout of ['compact', 'top', 'bottom']) {
  if (layout !== 'compact') await L.safely(`the layout ${layout}`, () => L.restart(layout));
  for (const [site, places] of layout === 'bottom' ? [[NEW, ['top', 'little', '800', 'far']], ['dev', ['top', '800']]] : [[NEW, ['top', 'little', '800', 'far']]]) for (const [page, theme] of THREE) await L.safely(`${layout} ${site} ${page} ${theme}`, () => L.walk({ site, layout, way: 'upright', page, theme }, places));
}
L.say('RESULT the light upright job is through'); process.exit();
