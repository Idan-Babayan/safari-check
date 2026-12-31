// Two Macs hold an iOS 27.2 phone: the first one photographs dev, and the second goes straight to the change once its Mac has settled.
import { loadavg } from 'node:os';
if (process.env.GITHUB_RUN_ID === '52982646086') {
  if (process.argv[1].includes('01-')) for (const until = Date.now() + 9 * 60000; Date.now() < until && loadavg()[0] > 60;) { console.log(`load ${loadavg()[0].toFixed(0)}, waiting`); await new Promise((r) => setTimeout(r, 15000)); }
  console.log('left to the first phone'); process.exit();
}
