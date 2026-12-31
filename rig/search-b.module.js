// in the head
// The other shape: the field's own focus() carries the option from the moment the dialog takes the focus, so Starlight's call carries it, and at a second tap ours goes in as in A.
const dialog = document.querySelector('site-search dialog');
if (dialog !== null) {
  const still = { preventScroll: true };
  const hold = (event) => { if (event.target instanceof HTMLInputElement) event.target.focus(still); };
  dialog.addEventListener('focusin', () => {
    const field = dialog.querySelector('input');
    if (field !== null) field.focus = () => HTMLElement.prototype.focus.call(field, still);
  });
  dialog.addEventListener('mousedown', hold);
  dialog.addEventListener('click', hold);
}
