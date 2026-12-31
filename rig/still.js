// The same page on every load, for comparing two builds pixel by pixel: the stars come from one sequence of numbers, begun again whenever their canvas is sized.
(() => {
  let s = 1; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'); Object.defineProperty(HTMLCanvasElement.prototype, 'width', { ...d, set(v) { s = 1; d.set.call(this, v); } });
})();
