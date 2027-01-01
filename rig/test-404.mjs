// The 404, which hangs the visitor's address as giant letters under a field that judges any other as it is typed. The loose letter is tapped down and the page it stood for opened, the field is tapped
// once and again, and a name, a long address, another script and emoji are typed with a finger on the phone's own keyboard, whose Go is pressed too. Every case is filmed, and what only the glass can
// tell, that the typing and the grey after it stand on one line, is read from a photograph.
import { appendFileSync, readFileSync } from 'node:fs';
import { hands } from './keys.mjs';
import { ink, pixels } from './photo.mjs';
import { lab, sleep } from './steps.mjs';

const PROBE = readFileSync('rig/404.js', 'utf8'), ASKED = 'hackthebox/easy/buzqueda', MEANT = 'hackthebox/easy/busqueda', OPEN = '.nf-first:not([hidden])', round = (n) => Math.round(n * 10) / 10, stands = (b) => (b ? `${round(b.y)} to ${round(b.y + b.h)}` : 'nothing');

export const notFound = async (P, OUT, site, { ways = ['upright', 'left', 'right'], only = /./, film = true } = {}) => {
  const L = lab(P, OUT), { say, verdict } = L, { press, type } = hands(P), left = []; let corner = null, landings = [];
  const read = () => P.js('return __sign.read()'), sign = () => P.js('return __sign.sign()');
  const take = async (label) => { const l = await P.js('return __sign.take()'); for (const e of l) appendFileSync(`${OUT}/404.jsonl`, JSON.stringify({ step: label, ...e }) + '\n'); return l; };
  // Until nothing has moved for most of a second: a slow phone brings its keyboard late.
  const rest = async (ms = 15000) => { let last = '', since = Date.now(); const t = since; while (Date.now() - t < ms) { const now = JSON.stringify(await read()); if (now !== last) { last = now; since = Date.now(); } else if (Date.now() - since > 900) break; await sleep(200); } return read(); };
  const keyboard = async (up) => { let k = await P.keyboard(); for (let i = 0; i < 30 && Boolean(k) !== up; i++) { await sleep(400); k = await P.keyboard(); } return Boolean(k) === up; };
  // A keyboard the case before left up is put away, and the page left to settle. Chrome gives back the last of the keyboard's room a while after it has gone, and a page that lands meanwhile moves with its window.
  const lower = async () => { if (!P.back || !(await P.keyboard())) return; await P.back(); const gone = await keyboard(false), s = await rest(); say(`the keyboard of the case before is ${gone ? 'away' : 'STILL UP'}, and ${s.sees[1]} px of the page are in sight`); };
  // The page with its letters hung and at rest, come to for the first time or again. Its corner is asked for here, before any keyboard: asking takes a finger, and one on the keyboard would write.
  const ready = async (first) => {
    await lower(); if (first && P.fresh) await P.fresh(true); await L.visit(`${site}/${ASKED}`); if (first && P.fresh) await P.fresh(false); await P.js(`return (${PROBE})`); for (let i = 0; i < 60 && !(await P.js(() => Boolean(document.querySelector('.nf-cell')) && !__sign.moving())); i++) await sleep(250);
    if (P.tidy) await P.tidy(say); L.forget(); corner = await L.corner(); await sleep(1300); const s = await rest(); await take('getting ready'); landings.push(await P.js('return __sign.jumps')); return s;
  };
  const tapAt = async (x, y) => { const [ex, ey] = (await L.state()).eye; await L.tapAt(corner.x + x - ex, corner.y + y - ey); };
  // A control below what is in sight is scrolled up by hand, and then tapped. (Chrome wants a second between a slide and a tap.)
  const tap = async (sel) => { const low = async () => { const b = await L.box(sel), [, bottom] = await P.js('return __sign.room()'); return b.y + b.h + 16 - bottom; }; for (let k = 0, off; k < 5 && (off = await low()) > 0; k++) { await L.hand(Math.min(off + 30, 150)); await L.corner(); await sleep(1300); } await L.tap(sel); };
  // The field tapped on the i-th letter of what is in it.
  const tapLetter = async (i) => { const b = await P.js((k) => __sign.letter(k), i); await tapAt(b.x + b.w / 2, b.y + b.h / 2); };
  const enter = async () => { await tapLetter(6); const up = await keyboard(true), s = await rest(); verdict(up && s.focused && s.from === 0 && s.to === s.value.length && s.to > 0, `the first tap brings the keyboard and takes the whole address (${s.from} to ${s.to} of "${s.value}")`); return s; };
  // A browser goes by the new address at once and shows the old page until it has the new one drawn, which takes a slow phone seconds.
  const arrived = async (how) => { const want = `/${MEANT}/`; let at = '', says = ''; for (let i = 0; i < 40 && !(at === want && says); i++) { await sleep(600); [at, says] = await P.js(() => [location.pathname, performance.getEntriesByName('first-contentful-paint').length ? document.querySelector('h1').textContent.trim() : '']).catch(() => ['', '']); } await sleep(1500); await L.shot(how); return verdict(at === want && says === 'Busqueda', `${how} opens the page (now at ${at}, which says "${says}")`); };

  // What no state of the page may break: the headline and the buttons keep their places in every frame (the keyboard, which takes some of Chrome's window, stands by then), nothing reaches
  // what the phone keeps at its sides, and no finger pulls the page sideways.
  const still = (from, l, when) => { const [head, buttons] = ['head', 'ways'].map((k) => round(Math.max(0, ...l.map((e) => Math.abs(e[k] - from[k]))))); return verdict(head <= 0.5 && buttons <= 0.5, `the headline and the buttons keep their places ${when} (off by ${head} and ${buttons} px at most)`); };
  const inside = async (when) => { const { inset, first, end, count, window } = await P.js('return __sign.edges()'), { wide } = await read(); verdict(count > 5 && first.at >= inset.left - 0.5 && end.at <= window - inset.right + 0.5 && wide <= 0, `all there is to read or tap keeps inside ${when}: from ${first.at} (${first.what}) to ${end.at} (${end.what}) of ${window}, the phone's own ${inset.left} and ${inset.right}`); };
  // Until its letters hang, a page that keeps no room for them shows the headline in their place, which a reader sees who comes for the first time and waits for the fonts. (Chrome's own window grows by the
  // phone's bottom bar then, 24 px, and takes what stands at its foot along.)
  const lands = (way) => { const far = landings.filter(Boolean).map((l) => round(Math.max(0, ...l.map(([from, to]) => Math.abs(to - from))))); L.tagged(`${way}: `); if (far.length) verdict(Math.max(...far) <= 30, `the headline lands where it stays (it jumped by ${far.join(', ')} px in ${far.length} visits)`); else say(`${way}: where the headline lands is not asked: this browser keeps no list of what has moved`); };
  const pulled = async (when) => { const [w, h] = (await L.state()).win.split('x').map(Number), [less, more] = [P.screen.w, P.screen.h].sort((a, b) => a - b), [X, Y] = w > h ? [more, less] : [less, more]; await L.drag(X * 0.85, Y * 0.55, X * 0.2, Y * 0.55, 250, 150); await sleep(1300); await L.told(); const s = await read(); verdict(!s.left && !s.across && s.zoom === 1, `a finger that pulls the page sideways ${when} does not move it (${s.left} px)`); };
  // The same letter typed and in grey, the i-th and the j-th of the line, in the photograph: its ink on the same rows, and as far apart as the letters between them are wide.
  const oneLine = async (file, i, j, what) => {
    const d = P.density, [, ey] = (await L.state()).eye, [a, b] = await P.js((...k) => k.map((n) => __sign.letter(n)), i, j), [top, bottom] = await P.js('return __sign.room()'), t = await P.js(() => __sign.text('.nf-rest > :last-child'));
    if (!verdict(t && t.y >= top && t.y + t.h <= bottom, `the whole line of the field is in sight (${stands(t)} of ${top} to ${bottom})`)) return;
    const photo = pixels(file), at = (q) => ink(photo, { x: (corner.x + q.x) * d + 1, y: (corner.y + t.y - ey) * d, w: q.w * d - 3, h: t.h * d }), [typed, grey] = [at(a), at(b)], off = round((grey.left - typed.left) / d - (b.x - a.x));
    verdict(Math.abs(typed.top - grey.top) <= 1 && Math.abs(typed.bottom - grey.bottom) <= 1 && Math.abs(off) <= 1, `${what} on the same line (its rows ${typed.top} to ${typed.bottom} and ${grey.top} to ${grey.bottom} of the photograph, ${off} px off its place)`);
  };

  const CASES = {
    'the loose letter': async () => {
      const s = await ready(true), before = await sign(), z = before.findIndex((c) => c.state === 'loose'); await L.shot('landed');
      verdict(before.map((c) => c.have).join('') === 'buzqueda' && before.filter((c) => c.state === 'loose').length === 1 && before[z]?.have === 'z' && s.says === 'One letter off.', `the address hangs with its z loose, and the headline says "${s.says}"`);
      await inside('as it lands'); await pulled('as it lands'); await take('pulled');
      await tap('.nf-loose'); await sleep(1200); const t = await rest(), l = await take('the z tapped'), now = (await sign())[z]; await L.shot('the z tapped');
      verdict(now.state === 'mended' && now.want === 's' && now.fell > 100 && t.says === "That's the one.", `a tap drops the z (${now.fell} px down) and puts the s up, and the headline says "${t.says}"`);
      verdict(t.value === MEANT && t.button === 'Open Busqueda', `the field holds ${t.value}, and the button says "${t.button}"`); still(t, l, 'as the words change'); await inside('with the long line');
      await tap(OPEN); await arrived('"Open Busqueda"');
    },
    'two taps': async () => {
      const { value } = await ready(); await enter(); await L.shot('tapped once'); await sleep(600);
      // In the middle of "easy". An iPhone puts a caret at either end of a word.
      await tapLetter(13); await sleep(1200); const s = await read(); await L.shot('tapped twice'); verdict(s.from === s.to && s.from >= 11 && s.from <= 15, `the second tap puts the caret where it came down, in "easy" (${s.from} to ${s.to})`);
      await type('x'); await rest(); const t = await read(); verdict(t.value === `${value.slice(0, s.from)}x${value.slice(s.from)}`, `and a letter typed then goes in there ("${t.value}")`); await L.shot('a letter typed');
    },
    'a name': async (way) => {
      await ready(); const s = await enter(); left.push(`${Math.round(s.sees[1])} px ${way}`); await take('tapped'); await type('bu'); const t = await rest(), l = await take('bu typed'), file = await L.shot('bu typed');
      verdict(t.value === 'bu', `typing takes the address's place ("${t.value}")`); verdict(t.grey === 'squeda', `the rest of the name follows in grey ("${t.grey}")`); await oneLine(file, 1, 4, 'the u of "bu" and the grey one stand');
      const a = await P.js(() => __sign.text('.nf-live')), [top, bottom] = await P.js('return __sign.room()'); verdict(t.answer === 'Nearly there. One page starts like that: Busqueda.' && a && a.y >= top && a.y + a.h <= bottom, `the answer by the field shows above the keyboard:"${t.answer}" (${stands(a)} of ${top} to ${bottom})`);
      still(s, l, 'as the words change'); await inside('with the answer'); await press('Go'); await arrived("the keyboard's Go");
    },
    // Twenty-eight letters and the first grey ones go into this phone's field, held either way, so more are typed until it scrolls.
    'a long address': async () => {
      await ready(); const start = 'picoctf/web-exploitation/coo', more = 'kie-monster-secret', all = `${start}${more}`, name = 'kie-monster-secret-recipe', s = await enter(); await take('tapped');
      await type(start); let t = await rest(); const file = await L.shot('coo typed'); verdict(t.value === start && t.grey === name, `"${t.value}" goes on in grey with "${t.grey}"`); await oneLine(file, 1, start.length + 1, 'the i of "picoctf" and the grey one stand');
      await type(more); t = await rest(); const l = await take('typed on'), apart = round(Math.max(0, ...l.filter((e) => e.e === 'frame' && e.grey).map((e) => Math.abs(e.scrolled - e.greyScrolled)))); await L.shot('typed on');
      verdict(t.value === all && t.grey === name.slice(more.length) && t.scrolled > 20, `"${t.value}" scrolls the field (${t.scrolled} px), with "${t.grey}" left`); verdict(t.greyScrolled === t.scrolled && apart <= 1, `and the grey follows it (${t.greyScrolled} px, ${apart} behind at most)`); still(s, l, 'as the words change'); await inside('with the long address');
    },
    'another script, emoji and the limit': async () => {
      await P.languages('he-IL'); await ready(); const s = await enter(); await take('tapped'); await press('next'); await type('שלום'); let t = await rest(), l = await take('Hebrew typed'), c = await sign(); await L.shot('Hebrew typed');
      // Each has a slot to itself, in the order they stand in on the glass, from the left.
      const letters = (word) => Array.from(new Intl.Segmenter().segment(word), (x) => x.segment), hung = (...word) => { const l = [...c].sort((a, b) => a.y - b.y || a.x - b.x); return l.map((x) => x.have).join() === word.join() && l.every((x, i) => x.state === 'loose' && x.w > 4 && (!i || x.y > l[i - 1].y || x.x >= l[i - 1].x + l[i - 1].w - 1)); };
      verdict(hung('ם', 'ו', 'ל', 'ש'), `each letter of another script hangs on its own, and the word runs from the right (${c.map((x) => `${x.have} at ${x.x}`).join(', ')})`); still(s, l, 'as the words change');
      // The first emoji there is, and one of those that are several joined into one, where the keyboard shows any.
      await press('emoji'); const faces = [...(await P.keys()).keys()].filter((k) => /\p{Extended_Pictographic}/u.test(k)), one = faces.find((k) => k.length === 2), joined = faces.find((k) => k.includes('\u200d')), more = [one, joined].filter(Boolean);
      await type(more.join('')); t = await rest(); c = await sign(); await L.shot('emoji typed'); verdict(t.value === `שלום${more.join('')}` && hung('ם', 'ו', 'ל', 'ש', ...more), `so does each emoji, ${joined ? 'a joined one too' : 'with no joined one on the keyboard'} (${c.map((x) => x.have).join(' ')})`);
      await press('letters'); for (let k = 0; k < 3 && t.value.length < 79; k++) { await press('ל', 79 - t.value.length); t = await rest(); } const most = t.value; await press('emoji'); await type(one); t = await rest(); verdict(most.length === 79 && t.value === most, `with one place left an emoji, which takes two, stays out whole (${most.length}, then ${t.value.length} characters)`);
      await press('letters'); await press('ל', 3); t = await rest(); l = await take('filled'); c = await sign(); await L.shot('filled'); verdict(t.value === `${most}ל` && t.value.isWellFormed() && c.length === letters(t.value).length, `the field stops at 80 characters, and the sign hangs them all (${t.value.length}, ${c.length} letters)`); verdict(t.says === 'The sign is full.', `the headline says "${t.says}"`);
      const foot = Math.max(...c.map((x) => x.y + x.h)); verdict(foot <= t.head, `the letters end above the headline (at ${round(foot)}, and it begins at ${t.head})`); await inside('with the sign full'); if (P.back) await P.back(); await keyboard(false); await rest(); await L.shot('the whole sign'); await pulled('with the sign full');
    },
  };
  // Turned the other way round, only what the phone keeps at its sides changes places, so there the cases that show every word are enough.
  for (const way of ways) {
    landings = [];
    for (const [name, f] of Object.entries(CASES)) {
      if (!only.test(`${way}, ${name}`) || (way === 'right' && !/letter|name/.test(name))) continue; L.tagged(`${way}, ${name}: `); let reel = null;
      try { await L.face(way); if (film) reel = await L.film('film'); await f(way); } catch (e) { say(`BROKE ${way}, ${name}: ${e.stack.slice(0, 600)}`); verdict(false, 'the test ran to its end'); await L.shot('broke'); } finally { if (reel) await reel.stop(); if (P.languages) await P.languages(); }
    }
    if (landings.length) lands(way);
  }
  await P.turn('upright').catch(() => {}); const { good, bad } = L.score(); say(`404 ${bad ? `${bad} of ${good + bad} FAILED` : `ALL ${good} PASSED`}`); return { good, bad, says: `The keyboard leaves ${left.join(', ')} of the page` };
};
