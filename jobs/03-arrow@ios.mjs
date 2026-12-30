// The arrow after an external link on Metasploitable 3, photographed in Safari in both themes.
import P from '../rig/phone.mjs';
const say = (s) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const URL_ = 'https://dev.idanlab.pages.dev/vulnhub/medium/metasploitable3/', OUT = process.env.OUT ?? '.';
await P.start(say);
for (const theme of ['light', 'dark']) {
  await P.open(`${URL_}?t=${Date.now()}`); await sleep(4000); await P.web();
  await P.js((t) => { localStorage.setItem('starlight-theme', t); document.documentElement.dataset.theme = t; }, theme);
  for (const [name, sel] of [['target', '.sl-markdown-content blockquote[data-lead] a[href^="https://github.com/rapid7"]'], ['line', '.sl-markdown-content a[href*="install_wamp.bat"]']]) {
    const at = await P.js((s) => { const a = [...document.querySelectorAll(s)].pop(); a.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = [...a.getClientRects()].pop(); return { text: a.textContent.trim(), left: r.left, top: r.top, right: r.right, bottom: r.bottom }; }, sel);
    await sleep(1800);
    await P.shot(`${OUT}/${theme}-${name}.png`);
    say(`${theme} ${name}: ${JSON.stringify(at)}`);
  }
}
await P.js(() => { localStorage.removeItem('starlight-theme'); });
say('done');
