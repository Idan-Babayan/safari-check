// in the head
// C without mousedown.
const dialog = document.querySelector('site-search dialog');
if (dialog !== null) {
  const still = { preventScroll: true }, root = document.documentElement;
  const own = () => root.clientWidth <= visualViewport.width + 1;
  const hold = (event) => { if (event.target instanceof HTMLInputElement && own()) event.target.focus(still); };
  dialog.addEventListener('focusin', () => {
    const field = dialog.querySelector('input');
    if (field !== null) field.focus = (options) => HTMLElement.prototype.focus.call(field, own() ? still : options);
  });
  dialog.addEventListener('click', hold);
}
