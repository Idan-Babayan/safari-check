// The candidate on a build of dev: a page pinched first, by every way of shutting the picture, then the picture on a page at its own size.
import P from '../rig/phone.mjs';
import { sites } from '../rig/sites.mjs';
import { magnified } from '../rig/test-magnified.mjs';
import { closePicture, openPicture } from '../rig/test-open-picture.mjs';
const OUT = process.env.OUT, r = {}; await P.start(); console.log(P.name);
const S = await sites(P, ['fix']), url = S.fix + '/hackthebox/easy/busqueda/', ends = ['tap', 'button', 'turn', 'double tap'];
r.magnified = await magnified(P, OUT, url, 'fix', { ends });
r.magnifiedSideways = await magnified(P, OUT, url, 'fix', { ways: ['left', 'right'], ends: ['tap', 'button', 'turn'] });
r.own = await openPicture(P, OUT, url, 'fix', { film: false, ends });
r.sideways = await openPicture(P, OUT, url, 'fix', { film: false, ways: ['left'], ends: ['tap', 'turn'] });
r.shut = await closePicture(P, OUT, url, 'fix');
console.log(JSON.stringify(r)); process.exit();
