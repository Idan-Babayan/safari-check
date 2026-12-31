// What a browser makes of the change, told to the server: whether it counts as an iPhone's or iPad's, whether the edge is drawn, whether the glows are masked and where the first light peaks.
addEventListener('load', () => {
  const b = getComputedStyle(document.body, '::before'), e = document.querySelector('.edge'), say = { t: performance.now(), e: 'tells', callout: CSS.supports('-webkit-touch-callout', 'none'), edge: e ? getComputedStyle(e).display : 'none in the page', mask: b.maskImage || b.webkitMaskImage, light: (/ at ([^,]+),/.exec(b.backgroundImage) || [])[1], browser: navigator.userAgent };
  navigator.sendBeacon('/__log', JSON.stringify({ id: 'it', page: location.pathname, lines: [say] }));
});
