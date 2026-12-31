// Chromium, Firefox and WebKit on this machine's desktop, with the change and without it, compared to the pixel: Home, and About in both themes, at three sizes, at the top, scrolled and at the end.
// A planted fault (the light moved, as an iPhone moves it) has to be seen, or the comparison says nothing. Playwright is fetched here, once.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { PAGES, builds } from './strip.mjs';

const SIZES = { desk: [1440, 900], tablet: [820, 1180], phone: [390, 844] }, sh = (c, ...a) => execFileSync(c, a, { cwd: 'pw', encoding: 'utf8', timeout: 900000, maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] });
export const desks = async (P, OUT, kinds, names) => {
  const t0 = Date.now(), say = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s ${s}`);
  if (!existsSync('pw/node_modules/playwright')) { mkdirSync('pw', { recursive: true }); writeFileSync('pw/package.json', '{"private":true}'); sh('npm', 'i', '--no-fund', '--no-audit', 'playwright'); }
  sh('npx', 'playwright', 'install', ...(process.platform === 'linux' ? ['--with-deps'] : []), ...kinds); say('Playwright is here');
  const pw = createRequire(`${process.cwd()}/pw/package.json`)('playwright'), S = await builds(P, names), css = readFileSync('rig/still.css', 'utf8');
  const one = async (kind) => {
    const b = await pw[kind].launch(), sum = { kind, version: b.version(), compared: 0, same: 0, differ: [], planted: 0, seen: 0 }; let asks = null;
    await Promise.all(Object.entries(SIZES).map(async ([size, [width, height]]) => {
      const ctx = await b.newContext({ viewport: { width, height }, reducedMotion: 'reduce' }); await ctx.addInitScript({ path: 'rig/still.js' }); const p = await ctx.newPage();
      for (const [page, theme] of [['home', 'dark'], ['about', 'light'], ['about', 'dark']]) {
        const got = {};
        for (const site of [...names, 'planted']) {
          const base = S[site] ?? S[names[1]]; await p.goto(base + PAGES[page]); if (page === 'about' && (await p.evaluate(() => document.documentElement.dataset.theme)) !== theme) { await p.evaluate((t) => localStorage.setItem('starlight-theme', t), theme); await p.goto(base + PAGES[page]); }
          await p.addStyleTag({ content: css }); if (site === 'planted') await p.evaluate(() => document.documentElement.style.setProperty('--wash-top', '10%'));
          asks ??= await p.evaluate(() => CSS.supports('-webkit-touch-callout', 'none')); const is = await p.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.decode().catch(() => 0))); await document.fonts.ready; return document.documentElement.dataset.theme; }); if (page === 'about' && is !== theme) throw new Error(`about is ${is}`);
          for (const y of [0, 900, 1e6]) { await p.evaluate(async (to) => { scrollTo({ top: to, behavior: 'instant' }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 250)))); }, y); (got[site] ??= []).push([y, await p.screenshot()]); }
        }
        for (const site of [...names.slice(1), 'planted']) got[site].forEach(([y, shot], i) => {
          const same = shot.equals(got[names[0]][i][1]), name = `${kind}-${size}-${page}-${theme}-${y}`; if (site === 'planted') { sum.planted++; if (!same) sum.seen++; return; }
          sum.compared++; if (same) sum.same++; else { sum.differ.push(`${name}-${site}`); writeFileSync(`${OUT}/${name}-${site}.png`, shot); writeFileSync(`${OUT}/${name}-dev.png`, got[names[0]][i][1]); }
          if (size === 'desk' && y === 900 && site === names[1]) writeFileSync(`${OUT}/look-${name}.png`, shot);
        });
      }
      await ctx.close();
    }));
    await b.close(); say(`RESULT ${kind} ${sum.version}: ${sum.same} of ${sum.compared} pictures the same to the byte, the planted fault seen in ${sum.seen} of ${sum.planted}, -webkit-touch-callout ${asks ? 'known' : 'not known'}${sum.differ.length ? ', DIFFER: ' + sum.differ.join(' ') : ''}`); return sum;
  };
  return Promise.all(kinds.map((k) => one(k).catch((e) => { say(`BROKE ${k}: ${e.stack.slice(0, 500)}`); return { kind: k, broke: true }; })));
};
