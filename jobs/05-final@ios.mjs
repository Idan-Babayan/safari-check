// The final script on a build of dev, everything the picture's test asks, then the search field and a film of a picture opened from a magnified page.
import P from '../rig/phone.mjs';
import { lab } from '../rig/steps.mjs';
import { sites } from '../rig/sites.mjs';
import { magnified } from '../rig/test-magnified.mjs';
import { closePicture, openPicture } from '../rig/test-open-picture.mjs';
const OUT = process.env.OUT, r = {}; await P.start(); console.log(P.name);
const S = await sites(P, ['fix']), url = S.fix + '/hackthebox/easy/busqueda/', ends = ['tap', 'button', 'turn', 'double tap'];
r.magnified = await magnified(P, OUT, url, 'fix', { ends }); r.magnifiedSideways = await magnified(P, OUT, url, 'fix', { ways: ['left', 'right'], ends: ['tap', 'button', 'turn'] });
r.own = await openPicture(P, OUT, url, 'fix', { film: false, ends }); r.ownSideways = await openPicture(P, OUT, url, 'fix', { film: false, ways: ['left', 'right'], ends: ['tap', 'button', 'turn'] }); r.shut = await closePicture(P, OUT, url, 'fix');
const L = lab(P, OUT); L.tagged('search: '); await L.face('upright'); await L.visit(url); await L.step('opened with a tap', () => L.tap('site-search button[data-open-modal]'), { settle: 2500 });
L.say(JSON.stringify(await P.js(() => { const i = document.activeElement, c = getComputedStyle(i); return { on: i.tagName + '.' + i.classList[0], visible: i.matches(':focus-visible'), outline: c.outline, border: c.border, caret: c.caretColor }; })));
r.film = await magnified(P, OUT, url, 'film', { ends: ['tap'], film: true });
console.log(JSON.stringify(r)); process.exit();
