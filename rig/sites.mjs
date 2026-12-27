// The builds of main and dev made by the newest run that made them, brought to this machine once, and served: as they are, and with each prototype added.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { serve } from './serve.mjs';
const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8', timeout: 300000, maxBuffer: 1e8 });
export const PORTS = { dev: 4601, a: 4602, b: 4603, main: 4604 };
const FILES = { dev: [], main: [], a: ['proto-a.js'], b: ['proto-a.js', 'proto-b.css', 'proto-b.js'] };
export const sites = async (P, names = ['dev', 'a', 'b', 'main']) => {
  const repo = process.env.GITHUB_REPOSITORY, out = {};
  for (const n of names) {
    const ref = n === 'main' ? 'main' : 'dev', root = `sites/${ref}`;
    if (!existsSync(`${root}/index.html`)) { const run = JSON.parse(gh('api', `repos/${repo}/actions/artifacts?name=site-${ref}&per_page=5`)).artifacts.filter((a) => !a.expired)[0].workflow_run.id; gh('run', 'download', String(run), '-R', repo, '-n', `site-${ref}`, '-D', root); }
    await serve({ port: PORTS[n], name: n, root, files: FILES[n] }); if (P.adb) P.adb('reverse', `tcp:${PORTS[n]}`, `tcp:${PORTS[n]}`);
    out[n] = `http://localhost:${PORTS[n]}`; console.log(`${n}: ${ref} built from ${existsSync(`${root}/built-from.txt`) ? readFileSync(`${root}/built-from.txt`, 'utf8').trim() : '?'} at ${out[n]}`);
  }
  return out;
};
