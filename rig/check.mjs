// The whole check on one phone, start to finish: the menu, today's picture on both live sites, and the picture with the fix. A summary comes last, and in the run's own page.
import { appendFileSync, mkdirSync } from 'node:fs';
import P from './phone.mjs';
import { menu } from './test-menu.mjs';
import { picture } from './test-picture.mjs';
import { proto } from './test-proto.mjs';
import { sites } from './sites.mjs';
import { busy } from './test-busy.mjs';
import { press } from './test-press.mjs';
const OUT = process.env.OUT ?? 'results', parts = (process.env.PARTS ?? 'menu picture fixed').split(' '), t0 = Date.now(), lines = [], page = '/hackthebox/easy/busqueda/'; let bad = 0;
const at = () => `${((Date.now() - t0) / 60000).toFixed(1)} min`, note = (s) => { lines.push(s); console.log(`##### ${s}`); }, dir = (n) => { mkdirSync(`${OUT}/${n}`, { recursive: true }); return `${OUT}/${n}`; };
const part = async (n, f) => { if (!parts.includes(n)) return; const t = Date.now(); try { note(`${await f()} (${((Date.now() - t) / 60000).toFixed(1)} min)`); } catch (e) { bad++; note(`${n} BROKE: ${e.message.slice(0, 200)}`); } };
await P.start(); note(`${P.name}, ready after ${at()}`);
await part('menu', async () => { const r = await menu(P, dir('menu'), `https://dev.idanlab.pages.dev/overthewire/bandit/12-13/`, { film: false }); bad += r.bad; return `phone menu on dev: ${r.good} passed, ${r.bad} failed`; });
await part('picture', async () => { const got = []; for (const [n, o] of [['dev', 'https://dev.idanlab.pages.dev'], ['main', 'https://idanlab.dev']]) for (const bar of ['small', 'large']) { const r = await picture(P, dir('picture'), o + page, `${n}-${bar}`, { bar }); got.push(`${n}, bar ${bar}: shut by ${r.shutBy} at the ${r.shutAt}, left at zoom ${r.zoomAfter}, ${r.moved}px away`); } return `today's picture: ${got.join(' | ')}`; });
await part('fixed', async () => { const S = await sites(P, ['b']), d = dir('fixed'), a = await proto(P, d, S.b + page, 'B', { film: false, ends: P.back ? undefined : ['tap', 'button', 'turn', 'double tap'] }), // an iPhone simulator takes no Escape from here
    s = await proto(P, d, S.b + page, 'B', { ways: ['left', 'right'], ends: ['tap', 'button', 'turn'], film: false }); bad += a.bad + s.bad; return `the picture with the fix: ${a.good + s.good} passed, ${a.bad + s.bad} failed`; });
await part('busy', async () => { const S = await sites(P, ['b']), a = await busy(P, dir('busy'), S.b + page, 'the page held for a second'); bad += a.bad; return a.s; });
await part('press', async () => { const S = await sites(P, ['dev', 'fix']), a = await press(P, dir('press'), { today: S.dev + page, fix: S.fix + page }); bad += a.bad; return a.s; });
await part('rehearsal', async () => { const S = await sites(P, ['fix']), a = await proto(P, dir('rehearsal'), S.fix + page, 'fix', { film: false, ends: ['tap', 'turn'] }); bad += a.bad; return `the picture with the component's script: ${a.good} passed, ${a.bad} failed`; });
note(`over after ${at()}`); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.map((l) => `- ${l}`).join('\n') + '\n');
await P.end(); process.exit(bad ? 1 : 0);
