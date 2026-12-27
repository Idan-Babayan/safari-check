// Evidence for the two iPhone items open in the ROADMAP: the strip above the quiet bar in Safari's Top and Bottom tab layouts, in both themes, scrolled down a writeup by hand; and what opens
// over the page beside the island: the menu, search and a picture, sideways both ways round and upright.
if (!/^ios/.test(process.env.PHONE)) process.exit();
const P = await import('../rig/ios.mjs'), { lab, sleep } = await import('../rig/steps.mjs'), { tabs } = await import('../rig/settings.mjs');
const OUT = process.env.OUT, L = lab(P, OUT), { say } = L, W = 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/';
await P.start(say); say(P.name);
const theme = async (t) => { await P.js((v) => localStorage.setItem('starlight-theme', v), t); };
const opens = async (layout) => {
  for (const way of ['left', 'right', 'upright']) {
    await L.face(way); await L.visit(W); L.tagged(`${layout} ${way}, `);
    await L.step('search', () => L.tap('site-search button[data-open-modal]'), { settle: 1800 }); say(JSON.stringify(await P.js('const d = document.querySelector("site-search dialog"), i = d.querySelector("input"); return { open: d.open, dialog: __rec.box(d), field: i && __rec.box(i), cancel: __rec.box(d.querySelector("button[data-close-modal]")) }')));
    await L.visit(W); await L.step('menu', () => L.tap('.sl-menu-button'), { settle: 1500 });
    await L.visit(W); await L.bring('starlight-image-zoom-zoomable img', 0.5); await L.step('picture', () => L.tap('starlight-image-zoom-zoomable img'), { settle: 1500 }); const s = await L.state();
    if (s.pic === 'open') { say(JSON.stringify(await P.js('return { button: __rec.box(document.querySelector("dialog .starlight-image-zoom-control")), caption: __rec.box(document.querySelector("dialog figcaption")) }'))); const r = await L.step('picture shut by its button', () => L.tap('.starlight-image-zoom-dialog .starlight-image-zoom-control'), { photo: false }); say(r.pic === 'shut' ? 'the button is in reach' : 'THE BUTTON DID NOT ANSWER'); }
  }
};
try { L.tagged('Compact, '); await opens('Compact'); } catch (e) { say('BROKE opens: ' + e.stack.slice(0, 400)); }
for (const layout of ['Bottom', 'Top', 'Compact']) try {
  await L.face('upright'); await tabs(layout, say, OUT); L.forget(); if (layout === 'Compact') break;
  for (const t of ['dark', 'light']) {
    L.tagged(`${layout} ${t}, `); await L.visit(W); await theme(t); const top = await L.visit(W); await L.shot('at the top');
    await L.bring('starlight-image-zoom-zoomable img', 0.62); await L.step('scrolled down', async () => {}, { settle: 900 });
    for (let i = 0; i < 3; i++) await L.hand(150, 260, 60); await L.step('scrolled on, the picture under the bar', async () => {}, { settle: 900 });
    await L.hand(-90, 260, 60); await L.step('a little back up', async () => {}, { settle: 900 });
  }
} catch (e) { say('BROKE ' + layout + ': ' + e.stack.slice(0, 400)); await P.shot(`${OUT}/broke-${layout}.png`).catch(() => {}); }
process.exit();
