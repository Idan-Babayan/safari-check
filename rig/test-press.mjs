// A long press: does the browser offer its own menu for a picture, to save, copy or share it? The picture in the writeup has to offer it. The open one is only reported,
// because the site takes its touches there. What the menu says is read from the phone's own screen, which is photographed while the finger is down and after.
import { writeFileSync } from 'node:fs';
import { lab, sleep } from './steps.mjs';
const IMG = 'starlight-image-zoom-zoomable img', OPEN = '.starlight-image-zoom-image';
// Where the first picture is empty, in shares of its width and height. An iPhone reads the words in a picture, and a press on one selects it instead.
const EMPTY = [0.12, 0.45];
// The menu's rows, in the phone's words. (A writeup's code blocks have a "Copy to clipboard" of their own, and are there before the press.)
const rows = async (P) => {
  if (P.back) return [...(await P.source()).matchAll(/ text="([^"]*\bimage\b[^"]*)"/gi)].map((m) => m[1].trim()).filter((s) => s.length < 40);
  const ids = await P.find('predicate string', "type IN {'XCUIElementTypeButton', 'XCUIElementTypeMenuItem', 'XCUIElementTypeCell'} AND (label BEGINSWITH 'Save' OR label BEGINSWITH 'Share' OR label CONTAINS 'Photos' OR label BEGINSWITH 'Copy' OR label IN {'Look Up', 'Translate'}) AND NOT (label CONTAINS 'clipboard')");
  const l = []; for (const id of ids.slice(0, 12)) l.push(await P.native('GET', `/element/${id}/attribute/label`).catch(() => '?')); return l;
};
// `builds` is a name and an address each.
export const press = async (P, OUT, builds, { rounds = 2, hold = 3500 } = {}) => {
  const L = lab(P, OUT), { say, verdict } = L, W = P.screen.w, got = {};
  for (let i = 1; i <= rounds; i++) for (const [name, url] of Object.entries(builds)) for (const where of ['in the writeup', 'open']) {
    L.tagged(`${name}, ${where}, ${i}: `); const k = `${name}, ${where}`; got[k] ??= [];
    try {
      await L.face('upright'); await L.visit(url); await P.js(() => { window.__menus = []; document.addEventListener('contextmenu', (e) => { const t = e.target.tagName.toLowerCase(); setTimeout(() => window.__menus.push(t + (e.defaultPrevented ? ', prevented' : ''))); }, true); });
      await L.bring(IMG, 0.45); await L.corner(); if (where === 'open') { const o = await L.step('opened', () => L.tap(IMG), { photo: false }); if (o.pic !== 'open') throw new Error('it did not open'); }
      const b = await L.box(where === 'open' ? OPEN : IMG), [x, y] = await L.screenOf(b.x + b.w * EMPTY[0], b.y + b.h * EMPTY[1]), before = await rows(P); await L.events('before');
      const held = P.fingers([[0, x, y], [hold, x, y]]).then(() => null, (e) => e); await sleep(2400); await L.shot('held'); const e = await held; if (e) throw e; await sleep(1500);
      await L.shot('let go'); const after = (await rows(P)).filter((r) => !before.includes(r)), ours = await P.js('return window.__menus').catch(() => ['?']), s = await L.state(); await L.events('held and let go');
      say(`PRESS ${k}: the phone's menu says ${after.length ? after.join(', ') : 'nothing'}; the page was asked for a menu on ${ours.join(' and ') || 'nothing'}; picture ${s.pic}, zoom ${s.zoom}`); got[k].push(after.length ? 'a menu' : 'none');
      if (where === 'in the writeup') verdict(after.length > 0, 'the picture in the writeup offers the browser\'s menu');
      if (i === 1) { try { writeFileSync(`${OUT}/screen-${k.replace(/\W+/g, '-')}.txt`, String(await P.source()).slice(0, 400000)); } catch {} }
      // The menu is put away before the next page, or it would still be there.
      if (after.length) { if (P.back) await P.back(); else await P.fingers([[0, W / 2, 90], [70, W / 2, 90]]); await sleep(1500); }
    } catch (e) { got[k].push('broke'); say(`BROKE ${k}: ${e.message.slice(0, 300)}`); verdict(false, 'the test ran to its end'); }
  }
  const says = `The browser's menu: ${Object.entries(got).map(([k, v]) => `${k}: ${v.join(', ')}`).join(' | ')}`; say(says); return { ...L.score(), says };
};
