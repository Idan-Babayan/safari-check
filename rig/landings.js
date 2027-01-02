// Put into a platform's landing beside the recorder: where its cards lie, which are open and whether every word of an open one shows, how far each arrow is from its card's foot, and how each card
// looks, for what a tap may leave behind. It only reads.
(() => {
  if (window.__cards) return 'again';
  const d = document, r = (n) => Math.round(n * 10) / 10, cells = [...d.querySelectorAll('.wc-cell')], pager = d.querySelector('.pagination-links');
  // Counted from the top of the page, where a scroll and a browser's bar leave a thing at its place.
  const box = (n) => { const b = n.getBoundingClientRect(); return { x: r(b.x + scrollX), y: r(b.y + scrollY), w: r(b.width), h: r(b.height) }; };
  const name = (c) => c.querySelector('.wc-title').textContent;
  const card = (c, i) => {
    const more = c.querySelector('.wc-more'), all = c.querySelector('.wc-all'), b = box(c.querySelector('.wc-card')), m = more && getComputedStyle(more).display !== 'none' ? box(more) : null;
    // `hides` is how much room its words need past the two lines at rest, and `foot` how far the middle of the arrow lies above the card's own foot: less than nothing, and it is under the next card.
    return { i, name: name(c), ...b, open: c.classList.contains('is-open'), says: more?.getAttribute('aria-expanded') === 'true', whole: !all || all.scrollHeight <= all.clientHeight + 1, hides: all ? r(all.scrollHeight - 2 * parseFloat(getComputedStyle(all).lineHeight)) : 0, arrow: Boolean(m), foot: m && r(b.y + b.h - m.y - m.h / 2), aside: m && r(b.x + b.w - m.x - m.w / 2) };
  };
  const read = () => {
    const grid = getComputedStyle([...d.querySelectorAll('.pi-grid')].at(-1)), p = pager.getBoundingClientRect();
    return { cols: Number(grid.getPropertyValue('--cols')), gap: parseFloat(grid.rowGap), cards: cells.flatMap((c, i) => (c.hidden ? [] : [card(c, i)])), pager: box(pager), sees: [r(p.y), r(p.bottom), r(window.visualViewport.height)], high: d.documentElement.scrollHeight, y: r(scrollY), left: r(d.documentElement.scrollHeight - innerHeight - scrollY), pills: [...d.querySelectorAll('.pi-pill')].filter((n) => n.getAttribute('aria-pressed') === 'true').map((n) => n.dataset.filter) };
  };
  // What a pointer's hover would change on a card: its border, its light, its sticker's tilt and its picture's brightness.
  const looks = () => cells.map((c) => { const k = c.querySelector('.wc-card'), s = c.querySelector('.wc-sticker'), g = c.querySelector('.wc-shot img'); return [getComputedStyle(k).borderTopColor, getComputedStyle(k, '::after').opacity, s ? getComputedStyle(s).transform : '', g ? getComputedStyle(g).filter : ''].join(' '); });
  const moving = () => d.getAnimations().some((a) => a.playState === 'running' && a.effect?.target?.closest?.('.wc-cell, .pi-wargame, .pagination-links'));
  // What a finger would press at the middle of a card's arrow.
  const top = (i) => { const b = cells[i].querySelector('.wc-more').getBoundingClientRect(), n = d.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('a, button'), c = n?.closest('.wc-cell'); return !n ? 'nothing' : n === cells[i].querySelector('.wc-more') ? 'itself' : c ? `the card of ${name(c)}` : n.className; };
  window.__cards = { read, looks, moving, top };
  return 'on';
})()
