// The phone turned and turned back with a picture open and enlarged: does the writeup come back to where it was? Three times each, on today's build (the page magnified, as it is there) and on B.
if (!/^ios/.test(process.env.PHONE)) process.exit();
const P = await import('../rig/ios.mjs'), { lab, sleep } = await import('../rig/steps.mjs'), { sites } = await import('../rig/sites.mjs');
await P.start(); console.log(P.name); const L = lab(P, process.env.OUT), S = await sites(P, ['dev', 'b']), IMG = 'starlight-image-zoom-zoomable img', page = '/hackthebox/easy/busqueda/', all = {};
// The heading or paragraph at the top of what is seen, as the reader's place.
const place = () => P.js(() => { const n = [...document.querySelectorAll('.sl-markdown-content > *')].find((x) => x.getBoundingClientRect().bottom > 120); return { y: Math.round(visualViewport.pageTop), first: (n?.textContent ?? '').trim().slice(0, 40) || n?.tagName }; });
for (const [name, b, open, big] of [['nothing open', 'b', false, false], ['open', 'b', true, false], ['open and enlarged', 'b', true, true], ['today, open', 'dev', true, false], ['today, open and magnified', 'dev', true, true]]) for (const way of ['left', 'right', 'left']) try {
  L.tagged(`${name}, ${way}: `); await L.face('upright'); await L.visit(S[b] + page, 1500); await L.bring(IMG, 0.45); await L.corner(); const a = await place();
  if (open) await L.step('opened', () => L.tap(IMG), { photo: false }); if (big) await L.step('pinched', () => L.pinch(200, 430, 90, 230), { photo: false });
  const m = await L.step('turned', () => L.face(way), { photo: false }), side = await place(); await L.face('upright'); const z = await L.step('turned back', async () => {}, { photo: false }), end = await place();
  (all[name] ??= []).push(`${a.y} > ${side.y} > ${end.y} (${m.pic} after the turn, zoom ${z.zoom})`); L.say(`RESULT ${name}: ${JSON.stringify([a, side, end])}`);
} catch (e) { console.log(`BROKE ${name} ${way}: ${e.message.slice(0, 200)}`); }
for (const [k, v] of Object.entries(all)) console.log(`TURNS ${k}: ${v.join(' | ')}`);
process.exit();
