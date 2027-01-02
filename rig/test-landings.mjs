// A platform's landing, whose cards open in place by an arrow. In one column, a phone upright, each card opens and shuts by itself and takes the room it needs. Held sideways, where they stand beside each
// other, one is open at a time: it grows past its place, and what lies under it slides down. So every step asks the same of all the cards at once: none over another, even gaps, and every arrow on its
// own card. The arrow is pressed with a finger, other taps land beside it, and the phone is turned, the cards filtered and the page left and come back to, each with a card open.
import { readFileSync } from 'node:fs';
import { lab, sleep } from './steps.mjs';

const PROBE = readFileSync('rig/landings.js', 'utf8'), RECORDER = readFileSync('rig/recorder.js', 'utf8'), SHOTS = '/hackthebox/', STICKERS = '/picoctf/';

export const landings = async (P, OUT, site, { ways = ['upright', 'left', 'right'], only = /./, film = false } = {}) => {
  const L = lab(P, OUT), { say, verdict } = L; let corner = '';
  const read = () => P.js('return __cards.read()');
  const wake = () => P.js(`(${RECORDER}); return (${PROBE})`);
  // Until nothing slides and nothing has moved for most of a second.
  const rest = async (ms = 12000) => { let last = '', since = Date.now(); const t = since; while (Date.now() - t < ms) { const now = JSON.stringify([await read(), await P.js('return __cards.moving()')]); if (now !== last || now.endsWith('true]')) { last = now; since = Date.now(); } else if (Date.now() - since > 700) break; await sleep(150); } return read(); };
  // Where the page's corner is on the screen is asked with a finger that slides, and Chrome drops the tap that comes within a second of a slide.
  const aim = async () => { const z = await L.corner(), now = `${z.x} ${z.y}`; if (now !== corner) { corner = now; await sleep(1300); } };
  const land = async (route) => {
    await L.visit(site + route); await P.js(`return (${PROBE})`); for (let i = 0; i < 40 && !(await read()).cards.some((c) => c.arrow); i++) await sleep(250);
    if (P.tidy) await P.tidy(say); L.forget(); corner = ''; await aim(); return rest();
  };
  const face = async (way) => { await L.face(way); corner = ''; };

  // A phone without a graphics chip shows a page a second or two after the page itself is done, so a photograph waits for the screen.
  const photo = async (label) => { await L.told(); await sleep(1500); return L.shot(label); };

  // What every step has to leave. The arrow lies on its card's last line, as far from the foot as on any other card, and is what a finger there would press.
  const wrong = async (s) => {
    const out = [], v = s.cards, near = (a, b) => Math.abs(a - b) <= 1;
    for (const [k, c] of v.entries()) {
      for (const o of v.slice(k + 1)) { const [w, h] = [Math.min(c.x + c.w, o.x + o.w) - Math.max(c.x, o.x), Math.min(c.y + c.h, o.y + o.h) - Math.max(c.y, o.y)]; if (w > 1 && h > 1) out.push(`${c.name} and ${o.name} lie over each other by ${Math.round(h)} px`); }
      if (s.cols === 1 && k && !near(c.y - v[k - 1].y - v[k - 1].h, s.gap)) out.push(`${Math.round(c.y - v[k - 1].y - v[k - 1].h)} px between ${v[k - 1].name} and ${c.name}, where others have ${s.gap}`);
      if (c.y + c.h > s.pager.y + 1) out.push(`${c.name} lies over the pager`);
      if (c.open !== c.says) out.push(`${c.name} is ${c.open ? 'open' : 'shut'} and says otherwise`); if (c.open && !c.whole) out.push(`${c.name} is open and some of its words are not`); if (c.open && !c.arrow) out.push(`${c.name} is open with no arrow to shut it`);
      if (c.arrow && (c.foot < 20 || c.foot > 34 || c.aside < 15 || c.aside > 45)) out.push(`the arrow of ${c.name} lies ${c.foot < 0 ? `${-c.foot} px below its card` : `${c.foot} px above its foot`}`);
    }
    if (s.cols > 1 && v.filter((c) => c.open).length > 1) out.push(`${v.filter((c) => c.open).map((c) => c.name).join(' and ')} are open beside each other`);
    return out;
  };
  const sound = async (when, s) => { const l = await wrong(s ?? (await rest())); return verdict(!l.length, `${when} ${l.length ? l.slice(0, 4).join('; ') + (l.length > 4 ? `; and ${l.length - 4} more` : '') : 'no card lies over another, the gaps are even and every arrow is on its own card'}`); };

  // The card's own arrow brought to the middle of the window and pressed with a finger. A tap that brought the page no click at all is Chrome's loss, and is made once more.
  const show = async (i) => { await P.js((k) => { const b = document.querySelectorAll('.wc-cell')[k].querySelector('.wc-more').getBoundingClientRect(); scrollTo({ top: scrollY + b.y + b.height / 2 - innerHeight * 0.55, behavior: 'instant' }); }, i); await sleep(500); };
  const press = async (i, what) => {
    await show(i); await aim(); const on = await P.js((k) => __cards.top(k), i); if (on !== 'itself') { say(`       where the arrow is drawn lies ${on}, so no finger can press it`); await photo('an arrow out of reach'); return null; }
    for (let k = 0; k < 2; k++) { const s = await L.step(`${what}${k ? ', once more' : ''}`, () => L.tap('.wc-more', i), { settle: 500, photo: false }); if (!P.back || s.events.some((e) => e.e === 'click')) break; say('       no click came'); await sleep(1500); }
    return rest();
  };
  const of = (s, i) => s.cards.find((c) => c.i === i), open = (s) => s.cards.filter((c) => c.open).map((c) => c.i).join();
  const shuts = async (i) => { const s = await press(i, 'its arrow again'); return verdict(Boolean(s) && !of(s, i).open, 'and its own arrow shuts it'); };
  // Cards with an arrow, first those that have a card under them, and of these the one that grows the most: what it pushes is what can go wrong.
  const arrows = (s) => s.cards.filter((c) => c.arrow).map((c) => ({ ...c, under: s.cards.some((o) => o.y > c.y + 1 && Math.abs(o.x - c.x) < 2) })).sort((a, b) => b.under - a.under || b.hides - a.hides);
  const went = async (to) => { let at = ''; for (let k = 0; k < 40 && at !== to; k++) { await sleep(500); at = await P.js(() => (document.readyState === 'complete' ? location.pathname : '')).catch(() => ''); } return at === to; };
  const back = async (route) => { if (P.back) await P.back(); else await P.js('history.back()'); const here = await went(route); await sleep(800); await wake(); L.forget(); corner = ''; await aim(); return here; };
  // A tap on the card's words, a good way from its arrow, which opens the writeup.
  const follow = async (i) => {
    const to = await P.js((k) => { const c = document.querySelectorAll('.wc-cell')[k], b = c.querySelector('.wc-desc').getBoundingClientRect(); scrollTo({ top: scrollY + b.y + 24 - innerHeight * 0.5, behavior: 'instant' }); return c.querySelector('.wc-card').pathname; }, i); await sleep(500); await aim();
    for (let k = 0; k < 2; k++) { const b = await P.js((k) => __rec.box(document.querySelectorAll('.wc-cell')[k].querySelector('.wc-desc')), i), [x, y] = await L.screenOf(b.x + b.w * 0.3, b.y + 24); await L.tapAt(x, y); if (await went(to)) return verdict(true, `a tap on its words opens ${to}`); say('       no page came'); }
    return verdict(false, `a tap on its words opens ${to}`);
  };

  const CASES = {
    'one card': async (way) => {
      const s = await land(STICKERS), before = await P.js('return __cards.looks()'), [c] = arrows(s), beside = s.cols > 1; await photo('landed'); await sound('as it lands', s);
      let t = await press(c.i, 'its arrow'); await photo('open'); if (!verdict(Boolean(t) && of(t, c.i).open && of(t, c.i).whole, `the arrow of ${c.name} opens it, every word of it`)) return;
      await sound('with it open', t); if (beside) verdict(t.high === s.high && s.cards.every((o) => Math.abs(o.x - c.x) < 2 || Math.abs(of(t, o.i).y - o.y) <= 1), `its neighbours stay, and the page is as high as it was (${s.high}, then ${t.high})`); else verdict(t.high > s.high, `the page grows with it (by ${t.high - s.high} px)`);
      await shuts(c.i); const after = await P.js('return __cards.looks()'); verdict(after.join() === before.join(), 'no colour and no tilt stays on a card after the taps'); await sound('with it shut');
      await follow(c.i); verdict(await back(STICKERS), 'Back leads to the landing'); await sound('come back to'); const again = await P.js('return __cards.looks()'); verdict(again.join() === before.join(), 'no colour and no tilt stays on the card that was followed'); await photo('come back to');
      t = await press(c.i, 'its arrow after Back'); if (verdict(Boolean(t) && of(t, c.i).open, 'its arrow still opens it')) await shuts(c.i); if (way === 'upright') await sound('after Back, shut');
    },
    'several cards': async () => {
      const s = await land(SHOTS), l = arrows(s).slice(0, 3).sort((a, b) => a.i - b.i); let t = null;
      for (const c of l) { t = await press(c.i, `the arrow of ${c.name}`); if (!verdict(Boolean(t) && of(t, c.i).open, `the arrow of ${c.name} opens it`)) return; } await photo('opened one after another');
      verdict(open(t) === (s.cols > 1 ? String(l.at(-1).i) : l.map((c) => c.i).join()), s.cols > 1 ? `beside each other only the last one is open (${open(t)})` : `in one column they all stay open (${open(t)})`); await sound('with that', t); await shuts(l.at(-1).i); await sound('with one shut');
    },
    // The filter that keeps the open card, the one that hides it, and all of them again.
    'a filter': async () => {
      let s = await land(STICKERS); const [c] = arrows(s), pill = (k) => L.step(`filter ${k}`, () => L.tap('.pi-pill', k), { settle: 500, photo: false }), up = async () => { await P.js(() => scrollTo({ top: 0, behavior: 'instant' })); await sleep(500); await aim(); };
      s = await press(c.i, 'its arrow'); verdict(Boolean(s) && of(s, c.i).open, `the arrow of ${c.name} opens it`);
      const [own, other] = await P.js((i) => { const cell = document.querySelectorAll('.wc-cell')[i], l = [...document.querySelectorAll('.pi-pill')].map((n) => n.dataset.filter), mine = l.findIndex((f) => Object.values(cell.dataset).includes(f)); return [mine, l.findIndex((f, k) => k && k !== mine)]; }, c.i);
      for (const [k, what] of [[own, 'its own group alone'], [other, 'another group too'], [own, 'the other group alone'], [0, 'all of them again']]) { await up(); await pill(k); s = await rest(); await sound(`filtered to ${what} (${s.pills.join()}, ${s.cards.length} cards),`, s); } await photo('all of them again');
      if (of(s, c.i).open) await shuts(c.i); s = await press(c.i, 'its arrow after the filters'); if (verdict(Boolean(s) && of(s, c.i).open, 'its arrow still opens it')) await shuts(c.i);
    },
    // Only a phone held sideways has cards beside each other. What they pushed has to be back, and every arrow with its card, once it is upright again.
    'the turn': async (way) => {
      for (const route of way === 'left' ? [SHOTS, STICKERS] : [SHOTS]) {
        const s = await land(route), l = arrows(s), [a] = l, b = l.find((c) => c.i !== a.i); verdict(s.cols > 1, `held sideways its cards stand beside each other, in ${s.cols} columns`);
        let t = await press(b.i, `the arrow of ${b.name}`); verdict(Boolean(t) && of(t, b.i).open, `the arrow of ${b.name} opens it`); await shuts(b.i); t = await press(a.i, `the arrow of ${a.name}`); verdict(Boolean(t) && of(t, a.i).open, `the arrow of ${a.name} opens it`); await sound('beside each other', t); await photo(`open sideways ${route}`);
        await face('upright'); t = await rest(); verdict(t.cols === 1 && (of(t, a.i).open || !of(t, a.i).arrow), `turned upright, in one column, ${a.name} stays open`); await sound('turned upright', t); await show(a.i); await photo(`turned upright ${route}`); const next = t.cards.find((c) => c.y > of(t, a.i).y); if (next) { await P.js((y) => scrollTo({ top: y - innerHeight * 0.45, behavior: 'instant' }), next.y + next.h); await sleep(400); await photo(`the cards under it ${route}`); }
        await aim(); if (of(t, a.i).open) await shuts(a.i); t = await press(a.i, `the arrow of ${a.name} once more`); if (verdict(Boolean(t) && of(t, a.i).open, `${a.name} opens upright`)) { await sound('opened upright', t); await shuts(a.i); }
        if (of(await read(), b.i).arrow) { t = await press(b.i, `the arrow of ${b.name}, shut before the turn`); if (verdict(Boolean(t) && of(t, b.i).open, `${b.name}, opened and shut before the turn, opens upright`)) { await sound('with that one open', t); } }
        await face(way); t = await rest(); verdict(t.cols > 1 && open(t) === '', `turned ${way} again, nothing is open`); await sound(`turned ${way} again`, t); await aim(); t = await press(a.i, `the arrow of ${a.name} there`); if (verdict(Boolean(t) && of(t, a.i).open, `${a.name} opens there too`)) await shuts(a.i);
      }
    },
    'turned while away': async (way) => {
      const s = await land(SHOTS), [a] = arrows(s), t = await press(a.i, `the arrow of ${a.name}`); verdict(Boolean(t) && of(t, a.i).open, `the arrow of ${a.name} opens it`); await follow(a.i); await face('upright'); await sleep(800);
      verdict(await back(SHOTS), 'Back leads to the landing'); const u = await rest(); verdict(u.cols === 1, 'in one column now'); await sound('come back to upright', u); await show(a.i); await photo('come back to upright');
      if (of(u, a.i).open) await shuts(a.i); const v = await press(a.i, `the arrow of ${a.name} after Back`); if (verdict(Boolean(v) && of(v, a.i).open, `${a.name} opens`)) { await sound('opened there', v); await shuts(a.i); } await face(way);
    },
    // The last card of the page pushes the pager down, into room that is there from the start. At the page's end all of the pager has to be in sight, above whatever the browser lays over its foot.
    'the foot': async () => {
      const s = await land(SHOTS), low = Math.max(...s.cards.map((c) => c.y)), last = s.cards.filter((c) => c.arrow && c.y > low - 2).at(-1) ?? s.cards.filter((c) => c.arrow).at(-1), t = await press(last.i, `the arrow of ${last.name}`); verdict(Boolean(t) && of(t, last.i).open, `the last card with an arrow, ${last.name}, opens`); await sound('with it open', t);
      const far = Math.min(320, Number((await L.state()).win.split('x')[1]) * 0.55); for (let k = 0, y = -1; k < 20; k++) { const now = (await read()).y; if (now === y) break; y = now; await L.hand(far, 260, 120); await sleep(500); }
      const e = await rest(); await photo('the end of the page'); verdict(e.left <= 1 && e.sees[0] >= 0 && e.sees[1] <= e.sees[2], `at the page's end the whole pager is in sight (${e.sees[0]} to ${e.sees[1]} of ${e.sees[2]})`);
      const next = '.pagination-links a[rel=next], .pagination-links a', to = await P.js((q) => document.querySelector(q).pathname, next); corner = ''; await L.corner(); await sleep(1300); await L.tap(next); verdict(await went(to), `and it answers a tap (${to})`);
    },
  };
  for (const way of ways) for (const [name, f] of Object.entries(CASES)) {
    // Held the other way round nothing differs but the sides, so there the turn is enough. Upright there is nothing to turn from.
    if (!only.test(`${way}, ${name}`) || (way === 'right' && name !== 'the turn') || (way === 'upright' && /turn/.test(name))) continue; L.tagged(`${way}, ${name}: `); let reel = null;
    try { await face(way); if (film) reel = await L.film('film'); await f(way); } catch (e) { say(`BROKE ${way}, ${name}: ${e.stack.slice(0, 600)}`); verdict(false, 'the test ran to its end'); await L.shot('broke'); } finally { if (reel) await reel.stop(); }
  }
  await P.turn('upright').catch(() => {}); const { good, bad } = L.score(); say(`LANDINGS ${bad ? `${bad} of ${good + bad} FAILED` : `ALL ${good} PASSED`}`); return { good, bad };
};
