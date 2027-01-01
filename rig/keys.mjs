// Words typed with a finger on the keyboard of the screen, as a reader types them, in any script it has. Android's own way to type is a hardware keyboard's, and a page is told of that one otherwise.
// P.keys() says where each key is: a letter, a figure, a sign or an emoji by itself, and the others by a name: Go, Delete, signs, letters, emoji, and next, which brings the keyboard after this one.
import { sleep } from './steps.mjs';

const PAGES = ['signs', 'letters', 'emoji', 'next'];
export const hands = (P) => {
  const taps = (places, every = 190) => P.fingers(places.map(([x, y], i) => [[i * every, x, y], [i * every + 55, x, y]]));
  const place = (keys, name) => { if (!keys.has(name)) throw new Error(`no key for ${name} on the screen, only ${[...keys.keys()].join(' ')}`); return keys.get(name); };
  // A key that brings other keys, and those keys once they stand: every one of them changes the letters on the screen. (The words offered above them come and go by themselves.)
  const turn = async (keys, name) => {
    const letters = (k) => [...k.keys()].filter((c) => /^\p{L}$/u.test(c)).sort().join(''), was = letters(keys); let last = was; await taps([place(keys, name)]);
    for (let i = 0; i < 25; i++) { await sleep(200); const now = await P.keys(), l = letters(now); if (l !== was && l === last) return now; last = l; } throw new Error(`the key ${name} brought no other keys`);
  };
  const press = async (name, times = 1) => { const keys = await P.keys(); if (PAGES.includes(name)) await turn(keys, name); else { await taps(Array(times).fill(place(keys, name)), 120); await sleep(300); } };
  // As much at once as the keys on the screen have, then the page of the keyboard that has the next letter.
  const type = async (text) => {
    let left = Array.from(new Intl.Segmenter().segment(text), (s) => s.segment), keys = await P.keys(), turned = 0;
    for (;;) {
      const lost = left.findIndex((c) => !keys.has(c)), now = lost < 0 ? left : left.slice(0, lost); if (now.length) { await taps(now.map((c) => keys.get(c))); left = left.slice(now.length); turned = 0; }
      if (!left.length) return sleep(300); if (++turned > 2) place(keys, left[0]);
      keys = await turn(keys, /\p{Extended_Pictographic}/u.test(left[0]) && keys.has('emoji') ? 'emoji' : keys.has('signs') ? 'signs' : 'letters');
    }
  };
  return { press, type };
};
