// Where every page title breaks in Safari on the simulated iPhone, at each column width from 288 to 428px. The phone is
// 402px wide, so the title's column is narrowed in the page. Read by each letter's widest client rect: WebKit gives the
// first letter of a line the end of the line above as well. A title with no page of its own takes its place in one, with the
// number the site's build worked out for it.
import P from '../rig/phone.mjs';
import { writeFileSync } from 'node:fs';
const say = (s) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SITE = "https://dev.idanlab.pages.dev", PAGE = "/vulnhub/medium/metasploitable3/", TITLES = [["msfroggenerator2",14.509],["MatchTheRegex",13.544],["Metasploitable 3",13.418],["LazySysAdmin",11.934],["transposition-trial",10.975],["WebDecode",10.372],["EVEN RSA CAN BE BROKEN???",9.949],["Basic Pentesting: 1",9.785],["FriendZone",9.353],["hashcrack",8.477],["Busqueda",8.231],["n0s4n1ty 1",7.924],["Insp3ct0r",7.629],["Ph4nt0m 1ntrud3r",7.625],["Pandora",6.978],["Cookie Monster Secret Recipe",6.621],["Kioptrix: Level 1.1",6.547],["Scan Surprise",6.443],["DISKO 1",6.162],["Rust fixme 3",6.031],["Rust fixme 2",5.979],["GET aHEAD",5.945],["Access",5.826],["Unified",5.781],["Binary Search",5.678],["Rust fixme 1",5.505],["Stonks",5.482],["Return",5.413],["Bandit 0 → 1",5.291],["Bandit 1 → 2",5.291],["Bandit 10 → 11",5.291],["Bandit 11 → 12",5.291],["Bandit 12 → 13",5.291],["Bandit 13 → 14",5.291],["Bandit 14 → 15",5.291],["Bandit 15 → 16",5.291],["Bandit 16 → 17",5.291],["Bandit 17 → 18",5.291],["Bandit 18 → 19",5.291],["Bandit 19 → 20",5.291],["Bandit 2 → 3",5.291],["Bandit 20 → 21",5.291],["Bandit 21 → 22",5.291],["Bandit 22 → 23",5.291],["Bandit 23 → 24",5.291],["Bandit 24 → 25",5.291],["Bandit 25 → 26",5.291],["Bandit 26 → 27",5.291],["Bandit 27 → 28",5.291],["Bandit 28 → 29",5.291],["Bandit 29 → 30",5.291],["Bandit 3 → 4",5.291],["Bandit 30 → 31",5.291],["Bandit 31 → 32",5.291],["Bandit 32 → 33",5.291],["Bandit 4 → 5",5.291],["Bandit 5 → 6",5.291],["Bandit 6 → 7",5.291],["Bandit 7 → 8",5.291],["Bandit 8 → 9",5.291],["Bandit 9 → 10",5.291],["Bandit Finale",5.291],["Bandit",5.291],["Forest",5.171],["secret",5.015],["head-dump",4.813],["Verify",4.685],["Super SSH",4.674],["PIE TIME",4.24],["SSTI1",4.161],["RED",3.674]], PAGES = ["/vulnhub/medium/metasploitable3/","/picoctf/web-exploitation/webdecode/","/picoctf/cryptography/even-rsa-can-be-broken/","/picoctf/cryptography/hashcrack/","/hackthebox/easy/busqueda/","/overthewire/bandit/12-13/"];

const sweep = (titles, from, to) => {
  const h = document.querySelector('h1#_top'), wrap = document.querySelector('.title-fit'), col = h.closest('.sl-container');
  for (const m of document.querySelectorAll('.sl-markdown-content')) m.style.display = 'none';
  const kept = [h.textContent, wrap ? wrap.getAttribute('style') : null], g = document.createRange(), out = [];
  col.style.maxWidth = 'none'; col.style.marginInline = '0';
  for (const [title, em] of titles ?? [[h.textContent.trim(), null]]) {
    if (titles) { h.textContent = title; if (wrap) wrap.setAttribute('style', `--title-em: ${em}`); }
    const t = h.firstChild, s = t.data, last = /[\s-](\d[\d.]*)\s*$/.exec(s), broken = [], alone = [], sizes = {};
    let wide = 0;
    for (let w = from; w <= to; w++) {
      col.style.width = `${w}px`;
      const size = parseFloat(getComputedStyle(h).fontSize), at = [];
      for (let i = 0; i < s.length; i++) {
        if (!s[i].trim()) { at.push(null); continue; }
        g.setStart(t, i); g.setEnd(t, i + 1);
        let q = null; for (const r of g.getClientRects()) if (!q || r.width > q.width) q = r;
        at.push(q);
      }
      let prev = -1, lines = 1;
      for (let i = 0; i < s.length; i++) {
        if (!at[i]) continue;
        if (prev >= 0 && Math.abs(at[i].top - at[prev].top) > size * 0.4) {
          lines++;
          if (prev === i - 1 && s[prev] !== '-') broken.push([w, `${s.slice(0, i)}|${s.slice(i)}`]);
          if (last && i === s.lastIndexOf(last[1])) alone.push(w);
        }
        prev = i;
      }
      wide = Math.max(wide, ...at.filter(Boolean).map((q) => q.right - col.getBoundingClientRect().left - w));
      if (w === 288 || w === 328 || w === 343 || w === 358 || w === 370 || w === 398 || w === 428) sizes[w] = [+size.toFixed(2), lines];
    }
    out.push({ title: s, em, broken, alone, sizes, over: +wide.toFixed(2) });
  }
  h.textContent = kept[0]; if (wrap) wrap.setAttribute('style', kept[1]);
  col.style.width = ''; col.style.maxWidth = ''; col.style.marginInline = '';
  return { wrapped: Boolean(wrap), syne: document.fonts.check('800 35px Syne'), inner: innerWidth, dpr: devicePixelRatio, agent: navigator.userAgent, out };
};
const spans = (list) => { const o = []; for (const w of list) { const l = o.at(-1); if (l && w === l[1] + 1) l[1] = w; else o.push([w, w]); } return o.map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)).join(', '); };
const tell = (r, what) => {
  say(`${what}: ${r.out.length} titles, Syne in: ${r.syne}, wrapper: ${r.wrapped}, ${r.inner}px wide at ${r.dpr}x`);
  const b = r.out.filter((x) => x.broken.length), a = r.out.filter((x) => x.alone.length), o = r.out.filter((x) => x.over > 0.5);
  for (const x of b) say(`##### BROKEN ${x.title}: columns of ${spans(x.broken.map((q) => q[0]))}px, as ${[...new Set(x.broken.map((q) => q[1]))].join(' ; ')}`);
  for (const x of a) say(`##### NUMBER ALONE ${x.title}: columns of ${spans(x.alone)}px`);
  for (const x of o) say(`##### PAST ITS COLUMN ${x.title}: by ${x.over}px`);
  say(`##### ${what}: ${b.length} titles broken, ${a.length} with the number alone, ${o.length} past the column`);
};

await P.start(say);
say(P.name);
const ready = async (route) => {
  await P.open(`${SITE}${route}?t=${Date.now()}`); await sleep(5000); await P.web();
  for (let i = 0; i < 20; i++) { if (await P.js(() => document.readyState === 'complete' && document.fonts.check('800 35px Syne') && Boolean(document.querySelector('h1#_top')))) break; await P.js(() => { document.fonts.load('800 35px Syne'); }); await sleep(1500); }
};
await ready(PAGE);
// In batches: one call to the page is given up after two minutes, and a Mac that has just booted its phone is slow.
let all = null;
for (let i = 0; i < TITLES.length; i += 6) {
  const t0 = Date.now(), part = await P.js(sweep, TITLES.slice(i, i + 6), 288, 428);
  if (all) all.out.push(...part.out); else all = part;
  if (i % 24 === 0) say(`${all.out.length} of ${TITLES.length} titles, the last six in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
say(all.agent);
tell(all, `every title, on ${SITE}${PAGE}`);
const OUT = process.env.OUT ?? '.';
const own = {};
for (const route of PAGES) {
  await ready(route);
  // As the phone shows it, before anything is narrowed.
  const as = await P.js(() => { const h = document.querySelector('h1#_top'), g = document.createRange(), t = h.firstChild, tops = new Set(); for (let i = 0; i < t.length; i++) { if (!t.data[i].trim()) continue; g.setStart(t, i); g.setEnd(t, i + 1); let q = null; for (const r of g.getClientRects()) if (!q || r.width > q.width) q = r; tops.add(Math.round(q.top)); } return { title: t.data, size: getComputedStyle(h).fontSize, lines: tops.size, width: h.getBoundingClientRect().width, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  say(`${route}: ${JSON.stringify(as)}`);
  await P.shot(`${OUT}/${route.split('/').filter(Boolean).at(-1)}.png`).catch((e) => say(`no picture: ${e.message.slice(0, 80)}`));
  own[route] = await P.js(sweep, null, 288, 428);
  tell(own[route], `its own page ${route}`);
}
writeFileSync(`${OUT}/titles.json`, JSON.stringify({ all, own }));
say('done');
