// What a test does on either phone: go to a page, put fingers on it, and say after every step whether the picture or the menu is open, the page zoom, the
// scroll position, and every resize of the window with its size. Aims are given in the page's own coordinates and turned into points of the screen here.
import { appendFileSync, readFileSync } from 'node:fs';

const RECORDER = readFileSync('rig/recorder.js', 'utf8');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const lab = (P, OUT) => {
  const t0 = Date.now(); let n = 0, tag = '', zero = null, bad = 0, good = 0;
  const say = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s ${s}`);
  const state = () => P.js('return __rec.state()');
  const short = (s) => `picture ${s.pic}, menu ${s.menu}, zoom ${s.zoom}, y ${s.y} (layout ${s.top}), x ${s.x}, window ${s.win}, layout ${s.lay}, sees ${s.vis}`;
  const verdict = (ok, what) => { ok ? good++ : bad++; say(`${ok ? 'PASS' : 'FAIL'} ${tag}${what}`); return ok; };
  // The page's own account since the last time: all of it to a file, what matters to the log.
  const events = async (label) => {
    const l = await P.js('return __rec.take()'); for (const e of l) appendFileSync(`${OUT}/events.jsonl`, JSON.stringify({ step: tag + label, ...e }) + '\n');
    const worth = l.filter((e) => /STOPPED|resize|orientation|PICTURE|error|cancel|toggle|^click$|dblclick|wheel|taken|hidden|key/.test(e.e));
    for (const e of worth) say(`       ${String(e.t).padStart(6)}ms ${e.e}${e.by ? ' by ' + e.by : ''}${e.on ? ' on ' + e.on : ''}${e.state ? ' ' + e.state : ''}${e.key ? ' ' + e.key : ''}${e.type ? ' ' + e.type : ''}${e.message ? ' ' + e.message : ''} | zoom ${e.zoom} y ${e.y} window ${e.win} layout ${e.lay} picture ${e.pic} menu ${e.menu}`);
    return l;
  };
  const shot = async (label) => { const file = `${OUT}/${String(++n).padStart(2, '0')}-${(tag + label).replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`; try { await P.shot(file); return file; } catch (e) { say('no picture: ' + e.message.slice(0, 100)); } };
  // One thing done to the phone, then what came of it.
  const step = async (label, f, { settle = 1100, photo = true } = {}) => {
    await f(); await sleep(settle); const s = await state(); say(`${tag}${label}: ${short(s)}`); const l = await events(label); if (photo) await shot(label); return { ...s, events: l };
  };
  // A swamped Mac can take half a minute to leave the page it is on, which is complete and answers for the one asked for. So the page it leaves is marked, and the
  // new one has to say its own address.
  const visit = async (url, wait = 2500) => {
    const there = () => P.js((u) => location.href === u && !window.__left && document.readyState === 'complete' && Boolean(document.body), new URL(url).href).catch(() => false); let here = false;
    for (let k = 0; k < 3 && !here; k++) { if (k) say(`${tag}still not there: asked for again`); await P.js('window.__left = true').catch(() => {}); await P.open(url); await sleep(wait); for (let i = 0; i < 60 && !(here = await there()); i++) await sleep(700); }
    if (!here) throw new Error(`the page never came: ${url}`);
    await P.js(`return (${RECORDER})`); await sleep(300); await P.js('return __rec.take()'); const s = await state(); say(`${tag}at ${url.replace(/^https?:\/\//, '')}: ${short(s)}`); return s;
  };

  // Where the page's corner is on the screen, asked with a finger: it goes down, slides sideways, too far for a tap, and the page says where it went down.
  const corner = async () => {
    // It only moves with the browser's bar. (An iPhone's window shrinks with the zoom, so its real height is worked out first.)
    const real = (q) => { const [w, h] = q.win.split('x').map(Number), k = Number(q.lay.split('x')[0]) / w; return k > 1.01 ? h * k : h; };
    const s = await state(); if (zero && Math.abs(zero.high - real(s)) < 9 && zero.lay === s.lay.split('x')[0]) return zero;
    const w = Math.max(P.screen.w, P.screen.h), wide = s.lay && Number(s.win.split('x')[0]) > Number(s.win.split('x')[1]), X = wide ? w * 0.5 : P.screen.w / 2, Y = wide ? P.screen.w * 0.55 : w * 0.5;
    let l = []; for (let k = 0; k < 2 && !l.length; k++) {
      if (k && P.recover) { await shot('no touch arrives'); say(`no touch reaches the page: ${(await P.recover()) ? 'it was the tab overview' : 'something is in the way'}`); }
      await events('before aiming'); await P.fingers([[0, X, Y], [60, X, Y], [260, X + 60, Y], [340, X + 60, Y]]); await sleep(250); l = (await events('aiming')).filter((e) => e.e === 'touch down');
    }
    if (!l.length) throw new Error('the finger did not reach the page');
    const [cx, cy] = l.at(-1).client.split(',').map(Number), now = await state(), [ox, oy] = now.eye;
    zero = { high: real(now), lay: now.lay.split('x')[0], x: X - (cx - ox) * now.zoom, y: Y - (cy - oy) * now.zoom }; say(`${tag}the page's corner is at ${zero.x.toFixed(1)},${zero.y.toFixed(1)} on the screen (window ${now.win}, zoom ${now.zoom})`); return zero;
  };
  const screenOf = async (x, y) => { const z = await corner(), s = await state(), [ox, oy] = s.eye; return [z.x + (x - ox) * s.zoom, z.y + (y - oy) * s.zoom]; };
  const box = (sel, i = 0) => P.js((q, k) => __rec.box(document.querySelectorAll(q)[k]), sel, i);
  // In points of the screen, from the corner of what is on it.
  const seen = (sel, i = 0) => P.js((q, k) => __rec.seen(document.querySelectorAll(q)[k]), sel, i);
  // Chrome for Android tells a page only with its next frame where a finger has moved it, and a slow phone can take seconds over that one. Asked for a frame, it has told. (Safari
  // tells at once, and its script answers before a promise does.)
  const told = async () => { if (P.back) await P.js(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => r(1), 50))))); };
  // Until the open picture has stopped flying, to the screen or home: a slow phone still carries it when a fast one has long put it down.
  const landed = async () => { for (let i = 0; i < 40 && (await P.js(() => { const n = document.querySelector('.starlight-image-zoom-image'); return Boolean(n) && n.getAnimations().some((a) => a.playState === 'running'); })); i++) await sleep(250); await told(); };
  const tapAt = async (x, y) => { await P.fingers([[0, x, y], [70, x, y]]); };
  const tap = async (sel, i = 0) => { const b = await box(sel, i); if (!b) throw new Error('nothing there: ' + sel); const [x, y] = await screenOf(b.x + b.w / 2, b.y + b.h / 2); await tapAt(x, y); return [x, y]; };
  const doubleTap = async (x, y) => { await P.fingers([[[0, x, y], [50, x, y]], [[150, x, y], [200, x, y]]]); };
  const drag = async (x1, y1, x2, y2, ms = 400, hold = 0) => { const t = [[0, x1, y1], [40, x1, y1], [40 + ms, x2, y2]]; if (hold) t.push([40 + ms + hold, x2, y2]); await P.fingers(t); };
  // Two fingers either side of a point, going from one distance apart to another.
  const pinch = async (x, y, from, to, { angle = 90, ms = 700, hold = 60 } = {}) => {
    const a = (angle * Math.PI) / 180, dx = Math.cos(a) / 2, dy = Math.sin(a) / 2, f = (s) => [[0, x + s * dx * from, y + s * dy * from], [80, x + s * dx * from, y + s * dy * from], [80 + ms, x + s * dx * to, y + s * dy * to], [80 + ms + hold, x + s * dx * to, y + s * dy * to]];
    await P.fingers(f(-1), f(1));
  };
  const hand = async (d, ms = 350, hold = 260) => { const z = await corner(), s = await state(), [w, h] = s.win.split('x').map(Number), mid = z.y + h * 0.5, X = z.x + w * 0.14; await drag(X, mid + d / 2, X, mid - d / 2, ms, hold); await sleep(700); };
  // Scrolls by hand until the element's middle is near a height of the window (0 the top, 1 the bottom), coming from above and never past it.
  const bring = async (sel, where = 0.5, i = 0) => {
    // The long way by script, the last of it by hand.
    await P.js((q, k, w) => { const b = document.querySelectorAll(q)[k].getBoundingClientRect(); scrollTo({ top: scrollY + b.y + b.height / 2 - innerHeight * w - 420, behavior: 'instant' }); }, sel, i, where); await sleep(900);
    for (let k = 0; k < 16; k++) {
      const b = await box(sel, i), s = await state(), h = Number(s.win.split('x')[1]), off = b.y + b.h / 2 - h * where; if (Math.abs(off) < 45) return b;
      const room = h * 0.5; await hand(Math.max(-room, Math.min(room, off > 120 ? off * 0.82 : off)));
    }
    return box(sel, i);
  };
  // The browser's bar made small by scrolling down, or large by scrolling up a little, as a reader's thumb does it. `large` is the window's height with the bar large.
  const bar = async (size, large) => {
    for (let k = 0; k < 5; k++) { const h = Number((await state()).win.split('x')[1]); if ((h > large + 10) === (size === 'small')) return true; await hand(size === 'small' ? 130 : -90, 260, 120); await sleep(500); }
    say(`the bar would not go ${size}`); return false;
  };
  // The phone turned, and the page with it.
  const face = async (way) => { await P.turn(way); zero = null; await sleep(1500); const w = await P.js('return [innerWidth, innerHeight]'); if ((way === 'upright') !== (w[1] > w[0])) throw new Error(`the page did not turn ${way}: ${w}`); };
  const film = async (label) => { let f = null; try { f = await P.film(`${OUT}/${(tag + label).replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.mp4`); } catch (e) { say('no film: ' + e.message.slice(0, 100)); } return { stop: async () => { try { if (f) await f.stop(); } catch (e) { say('the film: ' + e.message.slice(0, 100)); } } }; };
  return { P, OUT, face, hand, bar, say, state, short, verdict, events, shot, step, visit, corner, screenOf, box, seen, told, landed, tap, tapAt, doubleTap, drag, pinch, bring, film, forget: () => { zero = null; }, tagged: (t) => { tag = t; }, score: () => ({ good, bad }) };
};
