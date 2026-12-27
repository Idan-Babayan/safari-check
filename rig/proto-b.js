// Prototype B, on top of A. Two fingers enlarge the picture itself and one moves it, so the page is never magnified. The dialog takes no touch gesture of the
// browser's own (proto-b.css), and the picture is posed through its scale and translate, which leaves the plugin's transform to the plugin.
// The pose lives in an animation that is held, so moving it writes no attribute (css.md, "No frame writes an attribute").
(() => {
  const OPEN = 'starlight-image-zoom-opened';
  const SLOP = 8;
  const fingers = new Map();
  let picture = null, pose = null, scale = 1, x = 0, y = 0, down = null, handled = false;

  // From where the picture is now to another pose, or to the same one: a held animation shows its first keyframe.
  const move = (toScale = scale, toX = x, toY = y) => ({ scale: [String(scale), String(toScale)], translate: [`${x}px ${y}px`, `${toX}px ${toY}px`] });
  // Between the fingers: where the middle is, and how far apart they are.
  const grip = () => {
    const [a, b] = [...fingers.values()];
    return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, apart: Math.hypot(a.x - b.x, a.y - b.y) } : { x: a.x, y: a.y, apart: 0 };
  };
  const within = (value, limit) => Math.max(-limit, Math.min(limit, value));
  const forget = () => { fingers.clear(); picture = pose = null; scale = 1; x = y = 0; };

  addEventListener('pointerdown', (event) => {
    if (event.isPrimary) { fingers.clear(); handled = false; }
    if (event.pointerType === 'mouse' || !(event.target instanceof Element) || !document.body.classList.contains(OPEN)) return;
    const shown = event.target.closest('.starlight-image-zoom-dialog')?.querySelector('.starlight-image-zoom-image');
    if (!shown || fingers.size === 2) return;
    if (shown !== picture) { forget(); picture = shown; }
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (fingers.size === 1) down = grip();
    else handled = true;
  }, true);

  addEventListener('pointermove', (event) => {
    if (!fingers.has(event.pointerId)) return;
    const was = grip();
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const now = grip(), w = picture.offsetWidth, h = picture.offsetHeight;
    // At least three times its fitted size, and up to its own pixels.
    const most = Math.max(3, (picture.naturalWidth || w) / w);
    const next = was.apart ? Math.max(1, Math.min(most, scale * (now.apart / was.apart))) : scale;
    if (next === 1 && scale === 1) return;
    if (Math.hypot(now.x - down.x, now.y - down.y) > SLOP) handled = true;
    // The point of the picture between the fingers stays between them.
    const cx = picture.offsetLeft + w / 2, cy = picture.offsetTop + h / 2, grown = next / scale;
    scale = next;
    // The enlarged picture always covers the place it had when it fitted. So it is never lost off the screen, two fingers that stay where they are never
    // reach that limit, and at its fitted size it is back in its place.
    x = within(now.x - cx - (was.x - cx - x) * grown, ((scale - 1) * w) / 2);
    y = within(now.y - cy - (was.y - cy - y) * grown, ((scale - 1) * h) / 2);
    if (pose) pose.effect.setKeyframes(move());
    else { pose = picture.animate(move(), { duration: 1, fill: 'both' }); pose.pause(); }
  }, true);

  const lift = (event) => { fingers.delete(event.pointerId); };
  addEventListener('pointerup', lift, true);
  addEventListener('pointercancel', lift, true);

  // Safari sends a click after a gesture too, where two fingers spread evenly (it takes them for a two-finger tap) or one ended near where it went down, and the
  // plugin shuts the picture on any click. The click of a gesture that posed the picture goes no further. A key's click has no detail and always gets through.
  addEventListener('click', (event) => {
    if (!handled || !event.detail) return;
    handled = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  // The plugin shuts the picture by taking a class off <body>. The enlarged picture then shrinks back while the plugin's own move carries it home.
  addEventListener('DOMContentLoaded', () => {
    new MutationObserver(() => {
      if (document.body.classList.contains(OPEN) || !picture) return;
      if (pose && picture.isConnected) {
        const { transitionDuration, transitionTimingFunction } = getComputedStyle(picture);
        picture.animate(move(1, 0, 0), { duration: parseFloat(transitionDuration) * 1000, easing: transitionTimingFunction, fill: 'both' });
        pose.cancel();
      }
      forget();
    }).observe(document.body, { attributeFilter: ['class'] });
  });
})();
