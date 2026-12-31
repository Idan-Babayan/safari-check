// The theme button pressed at the top of the page and filmed: on a writeup, on About with the change, and on About as dev has it, there and back. The page presses it itself, which runs the same code
// as a finger. The light lab, with no agent in the phone.
import { NEW, light, mine, sleep } from '../rig/light.mjs';
import { filmed } from '../rig/strip-film.mjs';
if (!mine('sideways')) { console.log('left to another phone'); process.exit(); }
const OUT = process.env.OUT, L = await light(OUT);
await L.safely('upright', async () => { await L.visit(NEW, 'about', 'dark'); await L.turn('upright'); });
for (const [site, page, sel] of [[NEW, 'about', '#themeToggle'], ['dev', 'writeup', '[data-theme-toggle]'], ['dev', 'about', '#themeToggle']]) for (const theme of ['dark', 'light']) await L.safely(`${site} ${page} from ${theme}`, async () => {
  await L.visit(site, page, theme); await sleep(900); const c = await L.find(`film-${site}-${page}-${theme}`); let is = '?';
  const r = await filmed({ info: L.info }, { say: L.say, corner: async () => c ?? { y: 62 } }, OUT, `${site}-${page}-from-${theme}`, async () => { is = (await L.tell({ do: 'click', sel, rest: 900 })).theme; });
  L.say(`RESULT ${site} ${page}: from ${theme} to ${is}, in ${r.n} frames`);
});
process.exit();
