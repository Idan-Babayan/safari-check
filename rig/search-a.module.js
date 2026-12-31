// in the head
// The brief's prototype: ours is the focus that counts, as the dialog opens and at a second tap.
const dialog = document.querySelector('site-search dialog');
if (dialog !== null) {
  const hold = (target) => { if (target instanceof HTMLInputElement) target.focus({ preventScroll: true }); };
  dialog.addEventListener('focusout', (event) => hold(event.relatedTarget));
  dialog.addEventListener('mousedown', (event) => hold(event.target));
  dialog.addEventListener('click', (event) => hold(event.target));
}
