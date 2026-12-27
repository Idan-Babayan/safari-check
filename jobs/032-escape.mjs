// Escape on an iPhone with a keyboard: does the key arrive, and does it shut the picture, on today's build and on B, fitted and enlarged.
if (!/^ios/.test(process.env.PHONE)) process.exit();
const P = await import('../rig/ios.mjs'), { lab } = await import('../rig/steps.mjs'), { sites } = await import('../rig/sites.mjs');
await P.start(); const L = lab(P, process.env.OUT), S = await sites(P, ['dev', 'b']), IMG = 'starlight-image-zoom-zoomable img';
for (const [b, big] of [['dev', false], ['b', false], ['b', true]]) try {
  L.tagged(`${b}${big ? ' enlarged' : ''}: `); await L.visit(S[b] + '/hackthebox/easy/busqueda/'); await L.bring(IMG, 0.45); await L.corner(); const o = await L.step('opened', () => L.tap(IMG), { photo: false });
  if (big) await L.step('pinched', () => L.pinch(200, 430, 90, 230), { photo: false });
  const s = await L.step('Escape', () => P.key('Escape'), { settle: 1800 }); for (const e of s.events.filter((x) => x.e === 'key')) console.log('key arrived: ' + e.key);
  L.verdict(o.pic === 'open' && s.pic === 'shut' && s.zoom === 1 && s.y === o.y, `Escape shuts it, the writeup stays (y ${o.y} then ${s.y}, zoom ${s.zoom})`);
} catch (e) { console.log('BROKE ' + b + ': ' + String(e.stderr ?? e.stack).slice(0, 400)); }
process.exit();
