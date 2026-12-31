// The odd cases of a picture opened from a magnified page: a tap very soon after the pinch, a slight and a strong pinch, and Safari's small bar tapped while the picture is open.
import P from '../rig/phone.mjs';
import { lab, sleep } from '../rig/steps.mjs';
import { sites } from '../rig/sites.mjs';
const OUT = process.env.OUT, IMG = 'starlight-image-zoom-zoomable img', PIC = '.starlight-image-zoom-dialog .starlight-image-zoom-image', CLOSE = '.starlight-image-zoom-dialog .starlight-image-zoom-control';
await P.start(); const S = await sites(P, ['fix']), url = S.fix + '/hackthebox/easy/busqueda/', L = lab(P, OUT), { say } = L, at = (b) => (b ? `${b.w}x${b.h} at ${b.x},${b.y}` : 'nowhere');
const what = async () => { const s = await L.state(); say(`       picture ${at(await L.seen(PIC))}, button ${at(await L.seen(CLOSE))}, dialog ${at(await L.seen('.starlight-image-zoom-dialog'))}; zoom ${s.zoom}, page ${s.x},${s.y}, sees ${s.vis}`); return s; };
const ready = async (name) => { L.tagged(`${name}: `); await L.face('upright'); await L.visit(url); await L.bring(IMG, 0.5); await L.corner(); const b = await L.box(IMG); return L.screenOf(b.x + b.w * 0.4, b.y + b.h * 0.45); };
const CASES = {
  // One account of the fingers: two spread and lift, and one comes down again, that many ms later, where the picture surely is.
  ...Object.fromEntries([120, 300, 600].map((gap) => [`a tap ${gap} ms after the pinch`, async (x, y) => { const t = 80 + 700 + 60, s = [[0, x, y - 40], [80, x, y - 40], [780, x, y - 120], [t, x, y - 120]], u = [[0, x, y + 40], [80, x, y + 40], [780, x, y + 120], [t, x, y + 120]]; await L.step('pinched and tapped', () => P.fingers([s, [[t + gap, x, y], [t + gap + 60, x, y]]], u), { settle: 1700 }); await what(); await sleep(800); await L.step('looked at again', async () => {}); await what(); }])),
  'a slight pinch': async (x, y) => { await L.step('pinched', () => L.pinch(x, y, 100, 135, { hold: 200 }), { settle: 1800 }); await L.step('tapped the picture', () => L.tapAt(x, y), { settle: 1500 }); await what(); await L.step('shut', () => L.tapAt(x, y)); },
  'a strong pinch': async (x, y) => { await L.step('pinched', () => L.pinch(x, y, 60, 420, { hold: 200 }), { settle: 1800 }); await L.step('tapped the picture', () => L.tapAt(x, y), { settle: 1500 }); await what(); await L.step('shut', () => L.tapAt(x, y)); },
  "Safari's small bar tapped while it is open": async (x, y) => { await L.step('pinched', () => L.pinch(x, y, 80, 240, { hold: 200 }), { settle: 1800 }); await L.step('moved the page', () => L.drag(x + 20, y + 60, x, y - 60, 350, 200), { settle: 1500 }); await L.step('tapped the picture', () => L.tapAt(x, y), { settle: 1500 }); await what(); await L.step('the bar tapped', () => L.tapAt(P.screen.w / 2, P.screen.h - 30), { settle: 2000 }); await what(); },
};
for (const [name, f] of Object.entries(CASES)) try { await f(...await ready(name)); } catch (e) { say(`BROKE ${name}: ${e.message.slice(0, 200)}`); }
process.exit();
