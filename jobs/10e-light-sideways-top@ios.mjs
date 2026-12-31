// The phone held sideways, both ways round, with Safari's tabs at the top, as on the owner's phone: the change beside dev. The light lab, with no agent in the phone.
import { NEW, THREE, light, mine } from '../rig/light.mjs';
if (!mine('sideways')) { console.log('left to another phone'); process.exit(); }
const L = await light(process.env.OUT), layout = 'top'; await L.safely('the layout', async () => { await L.restart(layout); await L.visit(NEW, 'home', 'dark'); await L.turn('upright'); await L.find('upright'); });
for (const way of ['left', 'right']) { await L.safely(`turning ${way}`, () => L.turn(way)); for (const [site, places] of [[NEW, ['top', '400', 'far']], ['dev', ['top', '400']]]) for (const [page, theme] of THREE) await L.safely(`${way} ${site} ${page} ${theme}`, () => L.walk({ site, layout, way, page, theme }, places)); }
await L.safely('turning back', () => L.turn('upright')); L.say('RESULT the light sideways job in Top is through'); process.exit();
