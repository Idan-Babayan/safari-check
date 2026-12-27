// Test 1 on dev, on a phone that really turns, sideways to the end of the list.
import { menu } from '../rig/test-menu.mjs';
const P = await import('../rig/android.mjs');
await P.start(); console.log(P.name);
await menu(P, process.env.OUT, 'https://dev.idanlab.pages.dev/overthewire/bandit/12-13/', { ways: ['left', 'right'], turns: false });
process.exit();
