// Put into a page beside the recorder: where the search field is, and what the page and the part of it on the screen do while the search opens, frame by frame, with every
// focus, scroll and resize on the way. It only listens, and wraps focus() to say who asked and with what.
(() => {
  if (window.__search) return 'again';
  const d = document, vv = window.visualViewport, dialog = d.querySelector('site-search dialog'), r = (n) => Math.round(n * 10) / 10, t0 = performance.now();
  const box = (n) => { if (!n) return null; const q = n.getBoundingClientRect(); return q.width ? [q.x, q.y, q.width, q.height].map(r) : null; };
  const name = (n) => (n && n.nodeType === 1 ? (n.matches('[data-close-modal]') ? 'Cancel' : n.matches('[data-open-modal]') ? 'the magnifier' : n.matches('site-search input') ? 'the field' : n.tagName.toLowerCase() + (n.classList[0] ? '.' + n.classList[0] : '')) : String(n && n.nodeName));
  const field = () => dialog.querySelector('input');
  // `corner` is where the corner of what is on the screen lies, in this browser's own count of a rectangle, so field[1] - corner is the field's distance from the top of the screen's page.
  const read = () => ({ scrollY: r(scrollY), pageTop: r(vv.pageTop), offsetTop: r(vv.offsetTop), height: r(vv.height), scale: r(vv.scale), inner: innerHeight, corner: r(vv.pageTop - scrollY), field: box(field()), dialog: box(dialog), header: box(d.querySelector('header')), open: dialog.open, active: name(d.activeElement) });
  let log = [], last = '', until = 0, running = false;
  const put = (e, more = {}) => { log.push({ t: Math.round(performance.now() - t0), e, ...read(), ...more }); if (log.length > 6000) log.shift(); };
  const frame = () => { const now = JSON.stringify(read()); if (now !== last) { last = now; put('frame'); } if (performance.now() < until) requestAnimationFrame(frame); else running = false; };
  const follow = (ms = 3500) => { until = performance.now() + ms; if (!running) { running = true; requestAnimationFrame(frame); } };
  const on = (target, type, f) => target.addEventListener(type, f, { passive: true, capture: true });
  for (const type of ['focusin', 'focusout']) on(d, type, (e) => put(type, { on: name(e.target), related: name(e.relatedTarget) }));
  for (const type of ['touchstart', 'touchend', 'mousedown', 'mouseup', 'click']) on(d, type, (e) => { put(type, { on: name(e.target) }); follow(); });
  for (const type of ['cancel', 'close', 'toggle']) on(d, type, (e) => put(type, { on: name(e.target) }));
  on(window, 'scroll', () => put('scroll')); on(window, 'resize', () => put('resize')); on(vv, 'scroll', () => put('visual scroll')); on(vv, 'resize', () => put('visual resize'));
  on(d, 'visibilitychange', () => { put(d.hidden ? 'hidden' : 'shown'); follow(); }); on(d, 'keydown', (e) => put('key', { key: e.key })); on(d, 'input', () => put('input'));
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (o) { put('focus() asked', { on: name(this), options: JSON.stringify(o) || 'none' }); return focus.call(this, o); };
  window.__search = { read, follow, take: () => { const l = log; log = []; return l; } };
  return 'on';
})()
