// Prototype B, on top of A. Two fingers enlarge the picture itself and one moves it, so the page is never magnified.
//
// The open picture takes its touches whole, by two means that need each other. touch-action: none tells the browser beforehand to leave them alone, because a browser
// does not wait for a page that is slow to answer a touch, and pans it. And the browser's handling is cancelled as a finger goes down, because with touch-action alone
// Safari takes the touch away from a finger that starts slowly, and sends a click after it, and after most pinches, which shuts the picture. So the one click that
// should come, a plain tap's, is sent from here, and the plugin does with it what it does with any click. A mouse and a keyboard send no touch and meet none of this.
//
// The picture is posed through its scale and translate, which leaves the plugin's transform to the plugin. The pose lives in an animation that is held, so moving the
// picture writes no attribute (css.md, "No frame writes an attribute").
(() => {
  const OPEN = 'starlight-image-zoom-opened';
  // Points a finger may slip in a tap, milliseconds a tap may last, and how far the picture grows: as far as Safari and Chrome let a page be magnified.
  const SLOP = 8, TAP = 500, MOST = 5;
  let dialog = null, picture = null, source = null, pose = null, width = 0;
  let scale = 1, x = 0, y = 0, was = null, tap = null;

  // Between the first two fingers: where the middle is, and how far apart they are.
  const grip = ([a, b]) => (b
    ? { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, apart: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) }
    : { x: a.clientX, y: a.clientY, apart: 0 });
  // From where the picture is now to another pose, or to the same one: a held animation shows its first keyframe.
  const move = (toScale = scale, toX = x, toY = y) => ({ scale: [String(scale), String(toScale)], translate: [`${x}px ${y}px`, `${toX}px ${toY}px`] });
  const within = (value, limit) => Math.max(-limit, Math.min(limit, value));

  // A reader who had already magnified the page when the picture opened sees a part of it, and has to be able to pinch the page back. So the touches are the
  // browser's until the page is at its own size again. (Safari's visualViewport.scale is late after a pinch, its width is not.)
  const magnified = () => visualViewport.width * 1.02 < document.documentElement.clientWidth;
  const claim = () => {
    if (dialog) dialog.style.touchAction = magnified() ? '' : 'none';
  };
  visualViewport.addEventListener('resize', claim);

  const start = (event) => {
    was = tap = null;
    if (dialog && magnified()) return;
    event.preventDefault();
    // While the picture shuts, a touch does nothing.
    if (!dialog) return;
    was = grip(event.touches);
    if (event.touches.length === 1) tap = { ...was, at: event.timeStamp };
  };

  const follow = (event) => {
    if (!was) return;
    event.preventDefault();
    const now = grip(event.touches), w = picture.offsetWidth, h = picture.offsetHeight;
    if (tap && Math.hypot(now.x - tap.x, now.y - tap.y) > SLOP) tap = null;
    const next = was.apart && now.apart ? Math.max(1, Math.min(MOST, scale * (now.apart / was.apart))) : scale;
    // The point of the picture between the fingers stays between them. And the enlarged picture always covers the place it had when it fitted: so it is never lost off
    // the screen, two fingers that stay where they are never reach that limit, and at its fitted size it is back in its place.
    const cx = picture.offsetLeft + w / 2, cy = picture.offsetTop + h / 2, grown = next / scale;
    x = within(now.x - cx - (was.x - cx - x) * grown, ((next - 1) * w) / 2);
    y = within(now.y - cy - (was.y - cy - y) * grown, ((next - 1) * h) / 2);
    scale = next;
    was = now;
    if (pose) pose.effect.setKeyframes(move());
    else if (scale > 1) { pose = picture.animate(move(), { duration: 1, fill: 'both' }); pose.pause(); }
  };

  const lift = (event) => {
    if (!was) return;
    // Whichever finger is left goes on from where it is.
    if (event.touches.length) { was = grip(event.touches); return; }
    was = null;
    if (!tap || event.type !== 'touchend' || event.timeStamp - tap.at > TAP) return;
    event.preventDefault();
    event.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, clientX: tap.x, clientY: tap.y }));
  };

  const open = () => {
    dialog = document.querySelector('.starlight-image-zoom-dialog');
    picture = dialog.querySelector('.starlight-image-zoom-image');
    source = document.querySelector('.starlight-image-zoom-source');
    width = document.documentElement.clientWidth;
    claim();
    dialog.addEventListener('touchstart', start, { passive: false });
    dialog.addEventListener('touchmove', follow, { passive: false });
    dialog.addEventListener('touchend', lift, { passive: false });
    dialog.addEventListener('touchcancel', lift);
  };

  const shut = () => {
    // A turn shut it: the writeup is laid out anew, and Safari can leave it hundreds of pixels away. A reader who lost the picture that way is brought back to it.
    if (source && matchMedia('(hover: none)').matches && document.documentElement.clientWidth !== width) {
      const { top, bottom } = source.getBoundingClientRect(), middle = (top + bottom) / 2;
      if (middle < 0 || middle > innerHeight) source.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    // The enlarged picture shrinks back while the plugin's own move carries it home.
    if (pose && picture.isConnected) {
      const { transitionDuration, transitionTimingFunction } = getComputedStyle(picture);
      picture.animate(move(1, 0, 0), { duration: parseFloat(transitionDuration) * 1000, easing: transitionTimingFunction, fill: 'both' });
      pose.cancel();
    }
    dialog = picture = source = pose = was = tap = null;
    scale = 1;
    x = y = 0;
  };

  // The plugin opens and shuts its picture by a class on <body>.
  addEventListener('DOMContentLoaded', () => {
    new MutationObserver(() => {
      const opened = document.body.classList.contains(OPEN);
      if (opened && !dialog) open();
      else if (!opened && dialog) shut();
    }).observe(document.body, { attributeFilter: ['class'] });
  });
})();
