// The desktop's three engines again, with the build that ships.
import P from '../rig/phone.mjs';
import { desks } from '../rig/desks.mjs';
import { NEW } from '../rig/strip.mjs';
await desks(P, process.env.OUT, ['chromium', 'firefox', 'webkit'], ['dev', NEW]); process.exit();
