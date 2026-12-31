// The desktop's WebKit again, alone and twice over: in the job before, one of its pages never finished loading.
import P from '../rig/phone.mjs';
import { desks } from '../rig/desks.mjs';
import { NEW } from '../rig/strip.mjs';
for (const n of [1, 2]) { console.log(`time ${n}`); await desks(P, process.env.OUT, ['webkit'], ['dev', NEW]); } process.exit();
