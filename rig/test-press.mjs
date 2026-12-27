// A long press: does the browser offer its own menu for the picture, to save, copy or share it? Asked of the picture in the writeup, which is the control, and of the
// open one, on each build given. What the menu says is read from the phone's own screen, and the screen is photographed while the finger is down and after.
import { writeFileSync } from 'node:fs';
import { lab, sleep } from './steps.mjs';
const IMG = 'starlight-image-zoom-zoomable img', OPEN = '.starlight-image-zoom-image';
// The menu's rows, in the phone's words. (A writeup's code blocks have a "Copy to clipboard" of their own.)
const rows = async (P) => {
  if (P.back) return [...(await P.source()).matchAll(/<[^>]*menu_row_text[^>]*>/g)].map((m) => / text="([^"]*)"/.exec(m[0])?.[1] ?? '?');
  const ids = await P.find('predicate string', "type IN {'XCUIElementTypeButton', 'XCUIElementTypeMenuItem', 'XCUIElementTypeCell'} AND (label BEGINSWITH 'Save' OR label BEGINSWITH 'Share' OR label CONTAINS 'Photos' OR label BEGINSWITH 'Copy') AND NOT (label CONTAINS 'clipboard')");
  const l = []; for (const id of ids.slice(0, 12)) l.push(await P.native('GET', `/element/${id}/attribute/label`).catch(() => '?')); return l;
};
export const press = async (P, OUT, builds, { rounds = 2, hold = 3500 } = {}) => {
  const L = lab(P, OUT), { say } = L, W = P.screen.w, got = {}; let bad = 0;
  for (let i = 1; i <= rounds; i++) for (const [name, url] of Object.entries(builds)) for (const where of ['in the writeup', 'open']) {
    L.tagged(`${name}, ${where}, ${i}: `); const k = `${name}, ${where}`; got[k] ??= [];
    try {
      await L.face('upright'); await L.visit(url); await P.js(() => { window.__menus = []; document.addEventListener('contextmenu', (e) => { const t = e.target.tagName.toLowerCase(); setTimeout(() => window.__menus.push(t + (e.defaultPrevented ? ', prevented' : ''))); }, true); });
      await L.bring(IMG, 0.45); await L.corner(); if (where === 'open') { const o = await L.step('opened', () => L.tap(IMG), { photo: false }); if (o.pic !== 'open') throw new Error('it did not open'); }
      const b = await L.box(where === 'open' ? OPEN : IMG), [x, y] = await L.screenOf(b.x + b.w * 0.5, b.y + b.h * 0.5), before = await rows(P); await L.events('before');
      const held = P.fingers([[0, x, y], [hold, x, y]]).then(() => null, (e) => e); await sleep(2400); await L.shot('held'); const e = await held; if (e) throw e; await sleep(1500);
      await L.shot('let go'); const after = (await rows(P)).filter((r) => !before.includes(r)), ours = await P.js('return window.__menus').catch(() => ['?']), s = await L.state(); await L.events('held and let go');
      say(`PRESS ${name}, ${where}: the phone's menu says ${after.length ? after.join(', ') : 'nothing'}; the page was asked for a menu on ${ours.join(' and ') || 'nothing'}; picture ${s.pic}, zoom ${s.zoom}`); got[k].push(after.length ? 'menu' : 'none');
      if (i === 1) { try { writeFileSync(`${OUT}/screen-${k.replace(/\W+/g, '-')}.txt`, String(await P.source()).slice(0, 400000)); } catch {} }
      // The menu is put away before the next page, or it would still be there.
      if (after.length) { if (P.back) await P.back(); else await P.fingers([[0, W / 2, 90], [70, W / 2, 90]]); await sleep(1500); }
    } catch (e) { bad++; got[k].push('broke'); say(`BROKE ${k}: ${e.message.slice(0, 300)}`); }
  }
  const s = `a long press: ${Object.entries(got).map(([k, v]) => `${k}: ${v.join(', ')}`).join(' | ')}`; say(s); return { bad, s };
};
