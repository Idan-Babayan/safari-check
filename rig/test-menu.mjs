// The phone menu, on a long list scrolled to its end: the GitHub link and the theme switch are in full view, clear of the phone's own bar at the foot and of the
// browser's, and each answers a tap. Upright and sideways both ways round, with the browser's bar large and after scrolling has shrunk it. Then the phone is turned
// with the menu open: the menu shuts, and the next tap on a link of the page works.
import { lab, sleep } from './steps.mjs';

const BUTTON = '.sl-menu-button', GITHUB = '.mobile-preferences a[href*="github.com"]', THEME = '.mobile-preferences [data-theme-toggle]';
// Read in the page: the two icons, the insets, what a finger would hit at each icon's middle, and how close any words of the menu come to the sides.
const FOOT = () => {
  const pane = document.getElementById('starlight__sidebar'), probe = document.createElement('div'); probe.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.append(probe);
  const c = getComputedStyle(probe), inset = { top: parseFloat(c.paddingTop), right: parseFloat(c.paddingRight), bottom: parseFloat(c.paddingBottom), left: parseFloat(c.paddingLeft) }; probe.remove();
  const icon = (sel) => { const n = document.querySelector(sel), s = [...n.querySelectorAll('svg')].find((v) => v.getBoundingClientRect().width) ?? n, b = s.getBoundingClientRect(), hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), hit: Boolean(hit && n.contains(hit)) }; };
  let left = 1e9, right = -1e9, words = 0; const w = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = w.currentNode; if (!t.data.trim() || t.parentElement.closest('.sr-only, script, style')) continue; const r = document.createRange(); r.selectNodeContents(t); for (const b of r.getClientRects()) { if (!b.width || b.bottom < 0 || b.top > innerHeight) continue; words++; left = Math.min(left, b.left); right = Math.max(right, b.right); } }
  return { inset, github: icon('.mobile-preferences a[href*="github.com"]'), theme: icon('.mobile-preferences [data-theme-toggle]'), end: Math.round(pane.scrollHeight - pane.clientHeight - pane.scrollTop), long: pane.scrollHeight - pane.clientHeight, window: [innerWidth, innerHeight], words: { left: +left.toFixed(1), right: +right.toFixed(1), count: words } };
};

export const menu = async (P, OUT, url, { ways = ['upright', 'left', 'right'], bars = ['large', 'small'], turns = true, film = true, github = true, label = '' } = {}) => {
  const L = lab(P, OUT), { say, verdict } = L;
  // Chrome for Android drops the click of a tap that comes within about a second of a slide, on a bare page too, and a tip of its own can take a tap. So a tap that brought
  // the page no click is made once more. One that brought a click and no menu is the site's.
  const openMenu = async (how) => {
    let s = await L.step(how, () => L.tap(BUTTON), { settle: 1000, photo: false }); if (!P.back || s.menu === 'open' || s.events.some((e) => e.e === 'click')) return s.menu === 'open';
    say('       no click came: tapped again'); await L.shot('no click came'); await sleep(1500); s = await L.step(`${how} again`, () => L.tap(BUTTON), { settle: 1000, photo: false }); return s.menu === 'open';
  };
  const toEnd = async () => { for (let k = 0; k < 24; k++) { const f = await P.js(FOOT); if (f.end <= 1) return f; const z = await L.corner(), [w, h] = f.window, d = Math.min(h * 0.55, f.end + 60); await L.drag(z.x + w * 0.6, z.y + h * 0.5 + d / 2, z.x + w * 0.6, z.y + h * 0.5 - d / 2, 260, 120); await sleep(900); } return P.js(FOOT); };
  for (const way of ways) for (const bar of bars) {
    L.tagged(`${label}${way}, bar ${bar}: `); let f = null;
    try {
      await L.face(way); const top = await L.visit(url); if (film) f = await L.film('film');
      if (bar === 'small') verdict(await L.bar('small', Number(top.win.split('x')[1])), 'scrolling shrinks the bar');
      const s0 = await L.step('before the menu', async () => {}, { photo: false }); await L.corner();
      if (!verdict(await openMenu('menu button tapped'), 'the button opens the menu')) continue;
      const foot = await toEnd(), s1 = await L.step('scrolled to its end', async () => {});
      // The browser's bar can come and go while the list is dragged, so the page's corner is asked for again before anything small is aimed at. (Chrome wants a second between a slide and a tap.)
      L.forget(); await L.corner(); await sleep(1300);
      say(`       ${JSON.stringify(foot)}`);
      const low = Math.max(foot.github.y + foot.github.h, foot.theme.y + foot.theme.h), room = foot.window[1] - low;
      verdict(foot.end <= 1 && s1.menu === 'open', `the list is at its end (${foot.end}px left of ${foot.long})`);
      verdict(foot.github.hit && foot.theme.hit, 'nothing of the page covers the two icons');
      verdict(room >= foot.inset.bottom, `the icons end ${room.toFixed(1)}px above the window's foot, which is ${foot.inset.bottom}px of the phone's own`);
      verdict(foot.words.left >= foot.inset.left && foot.words.right <= foot.window[0] - foot.inset.right, `the words keep inside: from ${foot.words.left} (inset ${foot.inset.left}) to ${foot.words.right} of ${foot.window[0]} (inset ${foot.inset.right})`);
      const theme = () => P.js('return document.documentElement.dataset.theme'), was = await theme();
      await L.step('theme switch tapped', () => L.tap(THEME), { settle: 700 }); const now = await theme(); verdict(now !== was, `the theme switch answers a tap (${was} to ${now})`);
      await L.step('theme switch tapped back', () => L.tap(THEME), { settle: 700, photo: false }); verdict((await theme()) === was, 'and answers again');
      if (github) {
        const b = await L.box(GITHUB), [x, y] = await L.screenOf(b.x + b.w / 2, b.y + b.h / 2); await L.tapAt(x, y); let to = ''; for (let i = 0; i < 24; i++) { await sleep(700); try { to = await P.js('return location.href'); } catch { to = to || '?'; } if (/github\.com/.test(to)) break; }
        verdict(/^https:\/\/github\.com\/Idan-Babayan/.test(to), `the GitHub link answers a tap (now at ${to.slice(0, 60)})`);
      }
    } catch (e) { say(`BROKE ${way} ${bar}: ${e.stack.slice(0, 500)}`); verdict(false, 'the test ran to its end'); } finally { if (f) await f.stop(); }
  }
  if (turns) for (const [from, to] of [['upright', 'left'], ['left', 'upright'], ['upright', 'right'], ['right', 'upright']]) {
    L.tagged(`${label}turned ${from} to ${to}: `); let f = null;
    try {
      await L.face(from); await L.visit(url); if (film) f = await L.film('film');
      // A link of the page itself, in the part that an open menu makes inert: the pager's at the foot of the page.
      await P.js(`document.querySelector('.pagination-links a[rel=next]').scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(900);
      if (!verdict(await openMenu('menu button tapped'), 'the button opens the menu')) continue;
      const s = await L.step(`turned ${to}`, async () => { await L.face(to); }, { settle: 1200 }); verdict(s.menu === 'shut', 'the turn shuts the menu');
      const next = '.pagination-links a[rel=next]', want = await P.js((q) => document.querySelector(q).pathname, next); await P.js((q) => document.querySelector(q).scrollIntoView({ block: 'center', behavior: 'instant' }), next); await sleep(900);
      await L.step('before the link', async () => {}, { settle: 100 });
      await L.tap(next); let at = ''; for (let i = 0; i < 20; i++) { await sleep(600); try { at = await P.js('return location.pathname'); } catch {} if (at === want) break; } verdict(at === want, `the next tap on a link works (now at ${at})`);
    } catch (e) { say(`BROKE ${from} ${to}: ${e.stack.slice(0, 500)}`); verdict(false, 'the test ran to its end'); } finally { if (f) await f.stop(); }
  }
  await P.turn('upright').catch(() => {}); const { good, bad } = L.score(); say(`MENU ${bad ? `${bad} of ${good + bad} FAILED` : `ALL ${good} PASSED`}`); return { good, bad };
};
