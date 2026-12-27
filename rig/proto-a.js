// Prototype A. starlight-image-zoom shuts its picture on every resize of the window, and a phone sends one whenever its browser's bar moves.
// On a touch screen, while a picture is open, a resize that leaves the layout as wide as it was goes no further than this. A turn changes the width.
(() => {
  const touch = matchMedia('(hover: none)');
  let width = 0;
  const wide = () => document.documentElement.clientWidth;
  addEventListener('DOMContentLoaded', () => { width = wide(); });
  addEventListener('resize', (event) => {
    if (touch.matches && wide() === width && document.body.classList.contains('starlight-image-zoom-opened')) event.stopImmediatePropagation();
    else width = wide();
  }, true);
})();
