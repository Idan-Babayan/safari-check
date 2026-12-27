// Put into a page beside the recorder: at every frame of a gesture, where the fingers are, where the open picture is, and the size of everything that should not change.
(() => {
  if (window.__follow) return 'again';
  let rows = [], fingers = null, waiting = false, group = 0;
  const box = (n) => { if (!n) return null; const b = n.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 100) / 100); };
  const sample = () => {
    waiting = false; const d = document.querySelector('.starlight-image-zoom-dialog'), img = d && d.querySelector('.starlight-image-zoom-image'); if (!img || !fingers) return;
    rows.push({ g: group, t: Math.round(performance.now()), f: fingers, img: box(img), button: box(d.querySelector('button')), caption: box(d.querySelector('figcaption')), header: box(document.querySelector('header')), zoom: Math.round(visualViewport.scale * 1000) / 1000, y: Math.round(scrollY * 10) / 10 });
  };
  const read = (e) => { fingers = [...e.touches].map((t) => [Math.round(t.clientX * 100) / 100, Math.round(t.clientY * 100) / 100]); if (!waiting && fingers.length) { waiting = true; requestAnimationFrame(sample); } };
  addEventListener('touchstart', (e) => { group++; read(e); }, { passive: true, capture: true });
  addEventListener('touchend', () => { group++; }, { passive: true, capture: true });
  addEventListener('touchmove', read, { passive: true, capture: true });
  window.__follow = { take: () => { const r = rows; rows = []; return r; } };
  return 'on';
})()
