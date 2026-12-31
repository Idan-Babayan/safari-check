// A Mac that has just booted a phone is swamped. It gets seven minutes to settle before anything is asked of it.
if (process.env.GITHUB_RUN_ID === '52976040526') process.exit();
import { loadavg } from 'node:os';
const t = Date.now(); while (loadavg()[0] > 60 && Date.now() - t < 420000) await new Promise((r) => setTimeout(r, 5000)); console.log(`load ${loadavg()[0].toFixed(0)} after ${Math.round((Date.now() - t) / 1000)}s`); process.exit();
