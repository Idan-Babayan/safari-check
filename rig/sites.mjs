// For the live mode: the builds of main and dev made by the newest run that made them, brought to this machine once, and served, as they are or with a script of ours
// added, which is how a fix is tried on a phone before it is on dev (FILES says which; a *.module.js takes a component's script's place, as serve.mjs says).
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { serve } from './serve.mjs';
const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8', timeout: 300000, maxBuffer: 1e8 });
export const PORTS = { dev: 4601, a: 4602, b: 4603, main: 4604, fix: 4605, sa: 4606, sb: 4607, sc: 4608, sd: 4609, se: 4610, still: 4611, r1: 4612, r2: 4613, r3: 4614, r4: 4615 };
const FILES = { dev: [], main: [], a: ['proto-a.js'], b: ['proto-a.js', 'proto-b.js'], fix: ['fix.module.js', 'fix.css'], sa: ['search-a.module.js'], sb: ['search-b.module.js'], sc: ['search-c.module.js'], sd: ['search-d.module.js'], se: ['search-e.module.js'], still: ['search.module.js'], r1: ['search-r1.module.js'], r2: ['search-r2.module.js'], r3: ['search-r3.module.js'], r4: ['search-r4.module.js'] };
const up = new Set();
export const sites = async (P, names = ['dev', 'a', 'b', 'main']) => {
  const repo = process.env.GITHUB_REPOSITORY, out = {};
  for (const n of names) {
    const ref = n === 'main' ? 'main' : 'dev', root = `sites/${ref}`;
    // This run's own builds where it makes them, and they are waited for; else the newest there are.
    const newest = () => JSON.parse(gh('api', `repos/${repo}/actions/artifacts?name=site-${ref}&per_page=20`)).artifacts.filter((a) => !a.expired && (!process.env.SITES_RUN || String(a.workflow_run.id) === process.env.SITES_RUN))[0];
    if (!existsSync(`${root}/index.html`)) { let a = null; for (let i = 0; i < 60 && !(a = newest()); i++) await new Promise((r) => setTimeout(r, 10000)); if (!a) throw new Error(`no build of ${ref}`); gh('run', 'download', String(a.workflow_run.id), '-R', repo, '-n', `site-${ref}`, '-D', root); }
    if (!up.has(n)) { up.add(n); await serve({ port: PORTS[n], name: n, root, files: FILES[n] }); } if (P.adb) P.adb('reverse', `tcp:${PORTS[n]}`, `tcp:${PORTS[n]}`);
    out[n] = `http://localhost:${PORTS[n]}`; console.log(`${n}: ${ref} built from ${existsSync(`${root}/built-from.txt`) ? readFileSync(`${root}/built-from.txt`, 'utf8').trim() : '?'} at ${out[n]}`);
  }
  return out;
};
