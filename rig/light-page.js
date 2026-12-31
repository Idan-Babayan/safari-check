/* What a page says of itself and does when asked, for the light lab (rig/light.mjs): no agent is in the phone and nobody holds Safari's inspector, so the page asks our server what to do next. Fixed words only, because the site's own policy allows no eval. */
(() => {
  const id = Math.random().toString(36).slice(2, 8), rest = (ms) => new Promise((r) => setTimeout(r, ms)), frames = () => Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), rest(1500)]);
  const post = (o) => fetch('/__say', { method: 'POST', body: JSON.stringify({ id, url: location.href, ...o }) }).catch(() => {});
  const name = (e) => e && `${e.localName}${e.id ? '#' + e.id : ''}${e.classList?.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''}`;
  const state = () => { const e = document.querySelector('.edge'), v = visualViewport, d = document.documentElement; return { y: Math.round(scrollY), high: d.scrollHeight, win: `${innerWidth}x${innerHeight}`, lay: `${d.clientWidth}x${d.clientHeight}`, eye: [v.offsetLeft, v.offsetTop, v.scale], turned: screen.orientation?.type ?? String(window.orientation), theme: d.dataset.theme, colour: getComputedStyle(document.body).backgroundColor, edge: e && `${getComputedStyle(e).display} ${getComputedStyle(e).backgroundColor} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`, tapped: name(document.elementFromPoint(innerWidth / 2, 4)), seen: document.visibilityState }; };
  const run = async (c) => {
    if (c.do === 'scroll') scrollTo({ top: c.y, behavior: 'instant' });
    if (c.do === 'part') scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * c.part, behavior: 'instant' });
    if (c.do === 'click') document.querySelector(c.sel).click();
    if (c.do === 'mark') { let m = document.getElementById('__mark'); if (!m) { m = document.createElement('i'); m.id = '__mark'; document.body.append(m); } m.style.cssText = c.on ? 'position:fixed;left:0;top:0;width:100%;height:4px;background:#f0f;z-index:2147483647;pointer-events:none' : 'display:none'; if (!c.on) m.remove(); }
    if (c.do === 'go') { setTimeout(() => { location.href = c.url; }, 60); return; }
    await rest(c.rest ?? 300);
  };
  addEventListener('load', async () => {
    await rest(700); await post({ ready: true, ...state() });
    for (;;) { let c = null; try { c = await (await fetch(`/__next?id=${id}`, { cache: 'no-store' })).json(); } catch {} if (c?.n) { try { await run(c); await frames(); await post({ n: c.n, ...state() }); } catch (e) { await post({ n: c.n, error: String(e) }); } if (c.do === 'go') return; } else await rest(200); }
  });
})();
