// Put into the 404 beside the recorder: its address field and the grey after the typing, the answer under it, its letters, and where its words stand, frame by frame while a finger or the keyboard is at
// work, with everything the keyboard sends it on the way. It only listens.
(() => {
  if (window.__sign) return 'again';
  const d = document, vv = window.visualViewport, q = (s) => d.querySelector(s), r = (n) => Math.round(n * 10) / 10, field = q('.nf-address'), rest = q('.nf-rest'), word = q('.nf-word'), t0 = performance.now();
  // Counted from the top of the page, where a browser's bar, a scroll and the keyboard leave a thing at its place.
  const high = (s) => r(q(s).getBoundingClientRect().y + scrollY);
  const words = (s) => q(s).textContent.trim();
  const read = () => ({
    head: high('.nf-head'), ways: high('.nf-ways'), form: high('.nf-form'), left: r(vv.pageLeft), across: r(scrollX), wide: d.documentElement.scrollWidth - d.documentElement.clientWidth, zoom: r(d.documentElement.clientWidth / vv.width), sees: [r(vv.offsetTop), r(vv.height)],
    value: field.value, from: field.selectionStart, to: field.selectionEnd, focused: d.activeElement === field, scrolled: r(field.scrollLeft), grey: rest.lastElementChild.textContent, greyScrolled: r(rest.scrollLeft),
    says: words('.nf-head > :last-child'), line: words('.nf-line'), answer: words('.nf-live'), button: words('.nf-first:not([hidden])'),
  });
  // The sign, letter by letter in the order it hangs: what is there, what belongs there, the letter's own slot, and how far a dropped one has gone.
  const sign = () => [...word.querySelectorAll('.nf-cell')].map((n) => { const b = n.getBoundingClientRect(), has = (s) => n.querySelector(s)?.textContent ?? ''; return { state: [...n.classList].find((c) => /^nf-(held|loose|gap|mended|out|gone)$/.test(c)).slice(3), have: n.classList.contains('nf-held') ? n.textContent : has('.nf-letter, .nf-fall'), want: has('.nf-want'), name: n.getAttribute('aria-label') ?? '', x: r(b.x), y: r(b.y + scrollY), w: r(b.width), h: r(b.height), fell: n.querySelector('.nf-fall') ? parseFloat(getComputedStyle(n.querySelector('.nf-fall')).translate.split(' ')[1]) || 0 : 0 }; });
  const moving = () => word.getAnimations({ subtree: true }).some((a) => a.playState === 'running');

  // Every jump of the headline while the page landed, from where and to where. It is over by now, but Chrome keeps a list of what has moved for whoever asks later. (Safari keeps none.)
  // What moved counts once it was high enough to have the headline in it: a page drawn while its HTML still came moves too, and has none to show.
  const head = q('.nf-head'), jumps = PerformanceObserver.supportedEntryTypes.includes('layout-shift') ? [] : null; if (jumps) new PerformanceObserver((l) => { for (const { sources } of l.getEntries()) for (const { node, previousRect: from, currentRect: to } of sources) if ((node?.contains(head) || head.contains(node)) && from.height > head.getBoundingClientRect().y - node.getBoundingClientRect().y) jumps.push([r(from.y), to.height ? r(to.y) : innerHeight]); }).observe({ type: 'layout-shift', buffered: true });

  let log = [], last = '', until = 0, running = false;
  const put = (e, more = {}) => { log.push({ t: Math.round(performance.now() - t0), e, ...read(), ...more }); if (log.length > 6000) log.shift(); };
  const frame = () => { const now = JSON.stringify(read()); if (now !== last) { last = now; put('frame'); } if (performance.now() < until) requestAnimationFrame(frame); else running = false; };
  const follow = (ms = 3500) => { until = performance.now() + ms; if (!running) { running = true; requestAnimationFrame(frame); } };
  const on = (target, type, f) => target.addEventListener(type, f, { passive: true, capture: true });
  for (const type of ['touchstart', 'touchend', 'click', 'keydown']) on(d, type, () => follow());
  for (const type of ['focusin', 'focusout', 'select']) on(d, type, () => { put(type); follow(); });
  for (const type of ['compositionstart', 'compositionend']) on(field, type, (e) => put(type, { data: e.data }));
  on(field, 'input', (e) => { put('input', { how: e.inputType, data: e.data, composing: e.isComposing }); follow(); });
  on(field, 'scroll', () => put('field scrolled')); on(window, 'scroll', () => put('scroll')); on(vv, 'scroll', () => put('visual scroll')); on(vv, 'resize', () => { put('visual resize'); follow(); });

  // Where the i-th letter of what is typed begins, by the measure of the field's own font, and how wide one is. Every letter there is as wide as any other.
  const letter = (i) => { const c = getComputedStyle(field), pen = d.createElement('canvas').getContext('2d'), b = field.getBoundingClientRect(); pen.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const w = pen.measureText('0').width; return { x: b.x + parseFloat(c.paddingLeft) + i * w - field.scrollLeft, y: b.y, w, h: b.height, right: b.right }; };
  // The box round the words of an element, and not round the room kept for them.
  const text = (s) => { const g = d.createRange(); g.selectNodeContents(q(s)); const l = [...g.getClientRects()].filter((b) => b.width && b.height); if (!l.length) return null; const [x, y] = [Math.min(...l.map((b) => b.x)), Math.min(...l.map((b) => b.y))]; return { x, y, w: Math.max(...l.map((b) => b.right)) - x, h: Math.max(...l.map((b) => b.bottom)) - y }; };
  // What the site's own bar and the keyboard leave of the page, from top to bottom.
  const room = () => [Math.max(vv.offsetTop, q('header').getBoundingClientRect().bottom), vv.offsetTop + vv.height].map(r);
  // How near to the sides of the window anything comes that is there to be read or tapped, and what the phone keeps there for itself (its island, its round corners). A loose letter counts by its slot: the
  // empty corner of its box turns with it.
  const edges = () => {
    const probe = d.createElement('div'); probe.style.cssText = 'position:fixed;visibility:hidden;padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)'; d.body.append(probe); const c = getComputedStyle(probe), inset = { left: parseFloat(c.paddingLeft), right: parseFloat(c.paddingRight) }; probe.remove();
    let first = { at: 1e9 }, end = { at: -1e9 }, count = 0; const see = (b, what) => { if (!b.width || !b.height) return; count++; if (b.left < first.at) first = { at: r(b.left), what }; if (b.right > end.at) end = { at: r(b.right), what }; };
    const plain = (n) => !n.closest('.sr-only, .sl-skip-link, script, style, template, noscript, dialog, .nf-copy, .nf-rest, .nf-letter, .nf-fall') && getComputedStyle(n).visibility !== 'hidden';
    const walk = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const n = walk.currentNode; if (!n.data.trim() || !plain(n.parentElement)) continue; const g = d.createRange(); g.selectNodeContents(n); for (const b of g.getClientRects()) see(b, n.data.trim().slice(0, 24)); }
    for (const n of d.querySelectorAll('.nf-cell, .nf a, .nf button, .nf input, header svg')) if (plain(n)) see(n.getBoundingClientRect(), n.getAttribute('class') || n.tagName);
    return { inset, first, end, count, window: innerWidth };
  };
  window.__sign = { read, sign, moving, letter, text, room, edges, jumps, take: () => { const l = log; log = []; return l; } };
  return 'on';
})()
