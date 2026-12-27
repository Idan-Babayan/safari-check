// Keeps one booted phone alive on a runner and runs every test pushed to jobs/ on it, once, in name order. Booting a
// simulator here takes minutes and settles slowly, so tests are sent to a warm phone instead of starting one each time.
// A job named x@ios27.mjs runs on that phone alone, x@ios.mjs on every iPhone. Its output goes to the branch out-<phone>-<run>, as it is written.
import { spawn, execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';

const phone = process.env.PHONE, run = process.env.GITHUB_RUN_ID, until = Date.now() + Number(process.env.MINUTES ?? 120) * 60000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', timeout: 180000 }).trim();
const OUT = `${process.cwd()}/results`, branch = `out-${phone}-${run}`;

mkdirSync(OUT, { recursive: true });
git(OUT, 'init', '-q', '-b', branch);
git(OUT, 'config', 'user.name', 'Idan-Babayan');
git(OUT, 'config', 'user.email', 'contact@idanlab.dev');
git(OUT, 'remote', 'add', 'origin', `https://x-access-token:${process.env.GH_TOKEN}@github.com/${process.env.GITHUB_REPOSITORY}.git`);
const note = (s) => { const l = `${new Date().toISOString().slice(11, 19)} ${s}`; console.log(l); appendFileSync(`${OUT}/live.txt`, l + '\n'); };
const send = (why) => {
  try {
    git(OUT, 'add', '-A');
    if (!git(OUT, 'status', '--porcelain')) return;
    git(OUT, 'commit', '-q', '-m', why);
    git(OUT, 'push', '-q', 'origin', `HEAD:${branch}`);
  } catch (e) { console.log('push failed: ' + String(e.message).replace(/x-access-token:[^@]*/g, '***').slice(0, 300)); }
};

note(`${phone} is up, load ${loadavg().map((n) => n.toFixed(0)).join(' ')}`);
send('up');
const done = new Set();
while (Date.now() < until) {
  try { git('.', 'fetch', '-q', 'origin', 'main'); if (git('.', 'rev-parse', 'HEAD') !== git('.', 'rev-parse', 'origin/main')) git('.', 'checkout', '-q', '--force', '--detach', 'origin/main'); } catch (e) { console.log('fetch failed'); await sleep(5000); continue; }
  if (existsSync(`jobs/STOP`) || existsSync(`jobs/STOP@${phone}`)) { note('told to stop'); break; }
  const next = (existsSync('jobs') ? readdirSync('jobs') : []).filter((f) => f.endsWith('.mjs') && !done.has(f) && (!f.includes('@') || phone.startsWith(/@(.+)\.mjs$/.exec(f)[1]))).sort()[0];
  if (!next) { await sleep(4000); continue; }
  done.add(next);
  const name = next.replace(/\.mjs$/, '').replace(/@.*/, ''), dir = `${OUT}/${name}`, t = Date.now();
  mkdirSync(dir, { recursive: true });
  note(`${name} starts, load ${loadavg()[0].toFixed(0)}`);
  const child = spawn('node', [`jobs/${next}`], { env: { ...process.env, OUT: dir }, stdio: ['ignore', 'pipe', 'pipe'] });
  const write = (b) => { process.stdout.write(b); appendFileSync(`${dir}/log.txt`, b); };
  child.stdout.on('data', write); child.stderr.on('data', write);
  const over = new Promise((r) => child.on('exit', r)), limit = setTimeout(() => { write('\nstopped: 25 minutes\n'); child.kill('SIGKILL'); }, 25 * 60000);
  // What a long test has said so far goes out every 40 seconds.
  let live = true; const beat = (async () => { while (live) { for (let i = 0; i < 40 && live; i++) await sleep(1000); if (live) send(`${name}, running`); } })();
  const code = await over; live = false; clearTimeout(limit); await beat;
  note(`${name} ended with ${code} after ${((Date.now() - t) / 1000).toFixed(0)}s, load ${loadavg()[0].toFixed(0)}`);
  send(name);
}
note('over');
writeFileSync(`${OUT}/over.txt`, 'over\n');
send('over');
