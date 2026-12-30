// What the phone does to the page, as the page sees it. Put into a page by the debugger (a live site) or by serve.mjs (a build). It only listens:
// every listener is passive, and nothing on the page is changed but the one function that takes a class off an element, which is wrapped to say
// who closed the picture. __rec.take() hands over what happened since the last time.
(() => {
  if (window.__rec) return 'again';
  const d = document, vv = window.visualViewport, t0 = performance.now(), at = () => Math.round(performance.now() - t0);
  const r = (n, k = 1) => Math.round(n * 10 ** k) / 10 ** k;
  const OPEN = 'starlight-image-zoom-opened', GOING = 'starlight-image-zoom-transition';
  // Which corner a place is counted from: on a magnified page Safari counts a rectangle and a touch from the corner of what is on the screen, Chrome from the layout's
  // (webkit.org/b/257375). Counted on the whole page the two agree, so `eye` is where the corner of what is on the screen lies, as this browser counts.
  const eye = () => [r(vv.pageLeft - scrollX, 2), r(vv.pageTop - scrollY, 2)];
  const state = () => {
    const h = d.documentElement, b = d.body, pane = d.getElementById('starlight__sidebar');
    return {
      pic: b.classList.contains(OPEN) ? 'open' : b.classList.contains(GOING) ? 'closing' : d.querySelector('.starlight-image-zoom-dialog') ? 'left over' : 'shut',
      menu: pane && pane.matches(':popover-open') ? 'open' : 'shut',
      // Safari's visualViewport.scale is late after a pinch, its width is not. `y` is where the page is scrolled to, `top` where the layout is, which a magnified page can leave.
      zoom: r(h.clientWidth / vv.width, 2), y: r(vv.pageTop), x: r(vv.pageLeft), top: r(vv.pageTop - vv.offsetTop), win: `${innerWidth}x${innerHeight}`, lay: `${h.clientWidth}x${h.clientHeight}`, vis: `${r(vv.width)}x${r(vv.height)} at ${r(vv.offsetLeft)},${r(vv.offsetTop)}`, eye: eye(),
    };
  };
  let log = [], sink = null;
  const put = (e, more) => { const l = { t: at(), e, ...state(), ...more }; log.push(l); if (log.length > 4000) log.shift(); if (sink) sink(l); return l; };
  const on = (target, type, f, capture = true) => target.addEventListener(type, f, { passive: true, capture });
  const what = (n) => (n && n.nodeType === 1 ? `${n.tagName.toLowerCase()}${n.id ? '#' + n.id : ''}${n.classList && n.classList.length ? '.' + [...n.classList].slice(0, 2).join('.') : ''}` : String(n && n.nodeName));

  // Every resize of the window, with its size. The one of the visual viewport comes on every frame of a pinch, so a burst is one line.
  on(window, 'resize', () => put('resize'));
  on(window, 'orientationchange', () => put('orientationchange'));
  const burst = (target, type, name) => { let n = 0, timer = 0, from; on(target, type, () => { if (!n++) from = { t: at(), ...state() }; clearTimeout(timer); timer = setTimeout(() => { put(name, { times: n, since: from.t, from: `zoom ${from.zoom} y ${from.y} vis ${from.vis}` }); n = 0; }, 180); }); };
  burst(vv, 'resize', 'zoomed'); burst(vv, 'scroll', 'panned'); burst(d, 'scroll', 'scrolled');

  let moves = 0;
  const spot = (t) => ({ client: `${r(t.clientX)},${r(t.clientY)}`, screen: `${r(t.screenX)},${r(t.screenY)}` });
  on(d, 'touchstart', (e) => { moves = 0; put('touch down', { fingers: e.touches.length, on: what(e.target), ...spot(e.changedTouches[0]) }); });
  // Heard last, once every listener of the page has had the touch: whether the page kept it from the browser.
  on(window, 'touchstart', (e) => { if (e.defaultPrevented) put('touch claimed'); }, false);
  on(d, 'touchmove', () => { moves++; });
  on(d, 'touchend', (e) => put('touch up', { fingers: e.touches.length, moves, ...spot(e.changedTouches[0]) }));
  on(d, 'touchcancel', (e) => put('touch taken over', { fingers: e.touches.length, moves }));
  on(d, 'click', (e) => put('click', { on: what(e.target), client: `${r(e.clientX)},${r(e.clientY)}` }));
  on(d, 'dblclick', () => put('dblclick'));
  for (const type of ['pointerdown', 'pointerup', 'pointercancel']) on(window, type, (e) => put(type, { kind: `${e.pointerType}${e.isPrimary ? ' first' : ''}` }));
  on(d, 'wheel', () => put('wheel'));
  on(d, 'keydown', (e) => put('key', { key: e.key }));
  for (const type of ['cancel', 'close', 'toggle']) on(d, type, (e) => put(type, { on: what(e.target), state: e.newState }));
  on(d, 'visibilitychange', () => put(d.hidden ? 'page hidden' : 'page shown'));
  on(window, 'error', (e) => put('error', { message: String(e.message).slice(0, 200) }), false);

  const add = DOMTokenList.prototype.add, off = DOMTokenList.prototype.remove, by = () => (window.event ? window.event.type : 'no event');
  DOMTokenList.prototype.add = function (...a) { const now = a.includes(OPEN) && !this.contains(OPEN), out = add.apply(this, a); if (now) put('PICTURE OPENS', { by: by() }); return out; };
  DOMTokenList.prototype.remove = function (...a) { const now = a.includes(OPEN) && this.contains(OPEN); if (now) put('PICTURE CLOSES', { by: by() }); return off.apply(this, a); };

  // A listener that stops an event before the ones here see it is told on.
  const halt = Event.prototype.stopImmediatePropagation;
  Event.prototype.stopImmediatePropagation = function () { if (this.isTrusted) put('STOPPED', { type: this.type }); return halt.call(this); };

  // Where things are, for aiming at them and for judging them.
  const box = (n) => { if (!n) return null; const q = n.getBoundingClientRect(); return { x: r(q.x, 2), y: r(q.y, 2), w: r(q.width, 2), h: r(q.height, 2) }; };
  // The same in points of the screen, from the corner of what is on it: what the reader sees, whatever the page's zoom.
  const seen = (n) => { if (!n) return null; const q = n.getBoundingClientRect(), [x, y] = eye(), k = d.documentElement.clientWidth / vv.width; return { x: r((q.x - x) * k), y: r((q.y - y) * k), w: r(q.width * k), h: r(q.height * k) }; };
  // A place where an element is really on top, in the browser's own count: a magnified bar covers much of a page.
  const bare = (n) => { const [x, y] = eye(), l = []; for (let j = 1; j < 32; j++) for (let i = 1; i < 16; i++) { const p = [x + (vv.width * i) / 16, y + (vv.height * j) / 32]; if (d.elementFromPoint(...p) === n) l.push(p); } return l[l.length >> 1] ?? null; };
  window.__rec = { state, put, box, seen, bare, take: () => { const l = log; log = []; return l; }, stream: (f) => { sink = f; log.forEach(f); } };
  put('recorder on', { ua: navigator.userAgent, dpr: devicePixelRatio, hoverNone: matchMedia('(hover: none)').matches, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches });
  return 'on';
})()
