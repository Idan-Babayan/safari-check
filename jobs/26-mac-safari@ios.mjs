// Safari on the Mac itself, which must draw none of the change: it opens Home and About as the change has them, and each page tells the server what it finds.
import '../rig/second.mjs';
import { spawnSync } from 'node:child_process';
import P from '../rig/phone.mjs';
import { serve } from '../rig/serve.mjs';
import { NEW, roots, sleep } from '../rig/strip.mjs';
const at = await roots(P, [NEW]), got = {}; await serve({ port: 4630, name: NEW, root: at[NEW], files: ['tells.js'], log: (n, id, page, l) => { got[page] = l; console.log(`${page} ${JSON.stringify(l)}`); } });
console.log(String(spawnSync('/usr/libexec/PlistBuddy', ['-c', 'Print CFBundleShortVersionString', '/Applications/Safari.app/Contents/Info.plist']).stdout).trim());
for (const page of ['/', '/about/']) { for (let k = 0; k < 3 && !got[page]; k++) { spawnSync('open', ['-a', 'Safari', `http://localhost:4630${page}`]); for (let i = 0; i < 40 && !got[page]; i++) await sleep(1000); } }
for (const page of ['/', '/about/']) { const g = got[page]; console.log(`RESULT Safari on the Mac, ${page}: ${g ? `${!g.callout && g.edge === 'none' && g.mask === 'none' && / 0%$/.test(g.light) ? 'PASS' : 'FAIL'} touch-callout ${g.callout}, edge ${g.edge}, mask ${g.mask}, the light at ${g.light}` : 'FAIL it never told'}`); }
spawnSync('pkill', ['-x', 'Safari']); process.exit();
