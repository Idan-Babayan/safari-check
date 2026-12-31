// The desktop's three engines on the Linux machine that holds the Android phone.
import P from '../rig/phone.mjs';
import { desks } from '../rig/desks.mjs';
await desks(P, process.env.OUT, ['chromium', 'firefox', 'webkit'], ['dev', 'edge', 'foot']); process.exit();
