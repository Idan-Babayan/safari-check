// in place of: touchcancel
document.querySelector('starlight-image-zoom')?.setAttribute('data-hide-caption', '');
  /** The plugin's names: the class <body> has while a picture is open, its dialog, the copy of the picture the
      dialog shows, and the picture in the page, hidden meanwhile. */
  const OPENED = 'starlight-image-zoom-opened';
  const DIALOG = '.starlight-image-zoom-dialog';
  const COPY = '.starlight-image-zoom-image';
  const SOURCE = '.starlight-image-zoom-source';
  /** What the plugin copies to make its dialog. */
  const PATTERN = 'starlight-image-zoom template';
  /** The points a finger may slip in a tap on the picture, and the milliseconds that tap may last. */
  const TAP_SLIP = 8;
  const TAP_TIME = 500;
  /** How far the picture grows: as far as Safari and Chrome let a page be magnified. */
  const MAX_SCALE = 5;
  /** A change of the layout's height that no browser's bars make, and a split screen does, in points. */
  const BEYOND_BARS = 200;
  /** In the dialog's own points, which are points of the screen: a finger on a magnified page is counted in larger ones. */
  /** `button` is the dialog's, when the finger went down on it. */
  const root = document.documentElement;
  const viewport = window.visualViewport ;
  const touchScreen = window.matchMedia('(any-pointer: coarse)');
  let dialog                           = null;
  let picture                          = null;
  let source                          = null;
  /** The layout's size as the picture opened, and whether a resize has shut the picture. */
  let width = 0;
  let height = 0;
  let resized = false;
  let pose                   = null;
  let scale = 1;
  let x = 0;
  let y = 0;
  let was              = null;
  let tap             = null;
  /** The dialog of a picture that is on its way home, and whether the finger came down meanwhile. */
  let leaving                           = null;
  let late = false;
  /** Whether the last click came from the keyboard. */
  let byKey = false;
  /** Between the first two fingers: where the middle is, and how far apart they are. */
  function grip(fingers           )       {
    const { left, top, ratio } = frame();
    const a = fingers.item(0) ;
    const b = fingers.item(1) ?? a;
    return {
      x: ((a.clientX + b.clientX) / 2 - left) * ratio,
      y: ((a.clientY + b.clientY) / 2 - top) * ratio,
      apart: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) * ratio,
    };
  }
  /** Where the dialog's corner is, and how many of the dialog's own points one of the page's is. Asked of the
      dialog itself, because on a magnified page Safari counts a place from the corner of what is on the
      screen, and other browsers from the corner of the layout. */
  function frame()                                               {
    const { left, top, width: wide } = dialog .getBoundingClientRect();
    return { left, top, ratio: dialog .offsetWidth / wide };
  }
  /** From where the picture is now to another pose, or to the same one: a held animation shows its first
      keyframe. */
  function poses(toScale = scale, toX = x, toY = y)                           {
    return { scale: [String(scale), String(toScale)], translate: [`${x}px ${y}px`, `${toX}px ${toY}px`] };
  }
  function within(value        , limit        )         {
    return Math.max(-limit, Math.min(limit, value));
  }
  /** Safari's visualViewport.scale is late after a pinch, its width is not. */
  function magnified()          {
    return viewport.width * 1.02 < root.clientWidth;
  }
  /** On a magnified page the dialog the plugin is about to make is put over the part on the screen, at the
      page's own size. */
  function place()       {
    const pattern = document.querySelector(PATTERN)                              ;
    const made = pattern?.content.querySelector('dialog');
    if (!made) return;
    const { offsetLeft, offsetTop, width: wide, height: high } = viewport;
    const zoom = root.clientWidth / wide;
    // The plugin's 100dvh is no measure here: on a magnified page Safari leaves it as it was when its bar moves.
    Object.assign(made.style, magnified()
      ? { height: `${high * zoom}px`, transform: `translate(${offsetLeft}px, ${offsetTop}px) scale(${1 / zoom})`, transformOrigin: '0 0' }
      : { height: '', transform: '', transformOrigin: '' });
  }
  /** In that dialog the picture's size and its way home are worked out again. */
  function refit(opened                   , copy                  , from                  )       {
    const { left, top, ratio } = frame();
    const [fullWidth, fullHeight] = [opened.offsetWidth, opened.offsetHeight];
    const [planned, plannedHeight] = [parseFloat(copy.style.width), parseFloat(copy.style.height)];
    const grown = Math.min(fullWidth / planned, fullHeight / plannedHeight, Math.max(1, from.naturalWidth / planned));
    const w = planned * grown;
    const h = plannedHeight * grown;
    const home = from.getBoundingClientRect();
    const across = (home.width * ratio) / w;
    const down = (home.height * ratio) / h;
    const toX = (home.left + home.width / 2 - left) * ratio - fullWidth / 2;
    const toY = (home.top + home.height / 2 - top) * ratio - fullHeight / 2;
    const way = `scale(${across}, ${down}) translate3d(${toX / across}px, ${toY / down}px, 0)`;
    copy.dataset.zoomTransform = way;
    Object.assign(copy.style, {
      width: `${w}px`, height: `${h}px`, left: `${(fullWidth - w) / 2}px`, top: `${(fullHeight - h) / 2}px`,
      transition: 'none', transform: way,
    });
    // It sets out from there, as the plugin had it do.
    copy.getBoundingClientRect();
    Object.assign(copy.style, { transition: '', transform: '' });
  }
  function onStart(event            )       {
    was = null;
    tap = null;
    if (dialog === null) return;
    event.preventDefault();
    was = grip(event.touches);
    if (event.touches.length > 1) return;
    tap = { x: was.x, y: was.y, at: event.timeStamp, button: (event.target           ).closest('button') };
  }
  function onMove(event            )       {
    if (was === null || picture === null) return;
    event.preventDefault();
    const now = grip(event.touches);
    const w = picture.offsetWidth;
    const h = picture.offsetHeight;
    if (tap?.button === null && Math.hypot(now.x - tap.x, now.y - tap.y) > TAP_SLIP) tap = null;
    const spread = was.apart > 0 && now.apart > 0 ? now.apart / was.apart : 1;
    const next = Math.max(1, Math.min(MAX_SCALE, scale * spread));
    // The point of the picture between the fingers stays between them. And the enlarged picture always covers
    // the place it had when it fitted: so it is never lost off the screen, and at its fitted size it is back in
    // its place. Fingers that spread around a point of that place never reach the limit. Around one above or
    // below it they do, and the picture's near edge stays where it was.
    const middleX = picture.offsetLeft + w / 2;
    const middleY = picture.offsetTop + h / 2;
    const grown = next / scale;
    x = within(now.x - middleX - (was.x - middleX - x) * grown, ((next - 1) * w) / 2);
    y = within(now.y - middleY - (was.y - middleY - y) * grown, ((next - 1) * h) / 2);
    scale = next;
    was = now;
    if (pose !== null) {
      (pose.effect                  ).setKeyframes(poses());
    } else if (scale > 1) {
      pose = picture.animate(poses(), { duration: 1, fill: 'both' });
      pose.pause();
    }
  }
  function onLift(event            )       {
    if (was === null) return;
    // Whichever finger is left goes on from where it is.
    if (event.touches.length > 0) {
      was = grip(event.touches);
      return;
    }
    was = null;
    if (tap === null || event.type !== 'touchend') return;
    const { clientX, clientY } = event.changedTouches.item(0) ;
    // The button takes any press that ends on it, as buttons do, and the picture a short one.
    const meant = tap.button === null
      ? event.timeStamp - tap.at <= TAP_TIME
      : tap.button.contains(document.elementFromPoint(clientX, clientY));
    if (!meant) return;
    event.preventDefault();
    const click = { bubbles: true, cancelable: true, view: window, detail: 1, clientX, clientY };
    event.target?.dispatchEvent(new MouseEvent('click', click));
  }
  function onOpen()       {
    const opened = document.querySelector(DIALOG)                            ;
    const copy = opened?.querySelector(COPY) ?? null;
    // Asked twice, the browser shuts the dialog itself, and a resize makes the plugin finish.
    opened?.addEventListener('close', () => window.dispatchEvent(new Event('resize')));
    // The browser rings the button it focuses, however the picture was opened. Without a key it is focused again,
    // with no ring, which takes letting go of it first.
    if (!byKey) {
      const button = opened?.querySelector('button');
      button?.blur();
      button?.focus({ focusVisible: false, preventScroll: true });
    }
    // An SVG, left to the plugin: with no dialog here, nothing else in this script applies to it.
    if (opened === null || !(copy instanceof HTMLImageElement)) return;
    dialog = opened;
    picture = copy;
    source = document.querySelector(SOURCE)                    ;
    width = root.clientWidth;
    height = root.clientHeight;
    dialog.style.touchAction = 'none';
    if (magnified()) {
      // Safari scrolls a magnified page to keep the focused button clear of this padding.
      root.style.scrollPaddingTop = '0';
      refit(dialog, picture, source);
    }
    dialog.addEventListener('touchstart', onStart, { passive: false });
    dialog.addEventListener('touchmove', onMove, { passive: false });
    dialog.addEventListener('touchend', onLift, { passive: false });
    dialog.addEventListener('touchcancel', onLift);
  }
  function onShut()       {
    // A turn shut it, or a split screen: the writeup is laid out anew, and Safari can leave it hundreds of
    // pixels away. A reader who lost the picture that way is brought back to it. No other close moves the page.
    if (resized && source !== null) {
      // Counted on the page, where every browser agrees, against the part of it on the screen.
      const { left, top, width: wide, height: high } = source.getBoundingClientRect();
      const offX = left + wide / 2 + window.scrollX - viewport.pageLeft;
      const offY = top + high / 2 + window.scrollY - viewport.pageTop;
      if (offX < 0 || offX > viewport.width || offY < 0 || offY > viewport.height) source.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    }
    // The enlarged picture shrinks back while the plugin's own move carries it home.
    if (pose !== null && picture !== null && picture.isConnected) {
      const { transitionDuration, transitionTimingFunction } = getComputedStyle(picture);
      const duration = parseFloat(transitionDuration) * 1000;
      picture.animate(poses(1, 0, 0), { duration, easing: transitionTimingFunction, fill: 'both' });
      pose.cancel();
    }
    if (dialog !== null && touchScreen.matches) dialog.style.pointerEvents = 'none';
    root.style.scrollPaddingTop = '';
    leaving = dialog;
    dialog = null;
    picture = null;
    source = null;
    pose = null;
    was = null;
    tap = null;
    scale = 1;
    x = 0;
    y = 0;
    resized = false;
  }
  window.addEventListener('touchstart', () => {
    late = leaving?.isConnected === true;
    if (late) document.body.style.overflow = '';
  }, { capture: true, passive: true });
  window.addEventListener('touchend', (event) => {
    // A swipe cannot be cancelled once it scrolls the page.
    if (late && event.cancelable) event.preventDefault();
  }, { passive: false });
  window.addEventListener('resize', (event) => {
    // A dialog that is shut already has asked for this resize itself.
    if (dialog === null || !dialog.open || !touchScreen.matches) return;
    const bars = root.clientWidth === width && Math.abs(root.clientHeight - height) < BEYOND_BARS;
    if (bars) event.stopImmediatePropagation();
    else resized = true;
  }, true);
  // The click that opens a picture, before the plugin hears it. A key's click has no detail.
  window.addEventListener('click', (event) => {
    byKey = event.detail === 0;
    if (dialog === null) place();
  }, true);
  // The plugin opens and shuts its picture by a class on <body>.
  new MutationObserver(() => {
    const opened = document.body.classList.contains(OPENED);
    if (opened && dialog === null) onOpen();
    else if (!opened && dialog !== null) onShut();
  }).observe(document.body, { attributeFilter: ['class'] });
