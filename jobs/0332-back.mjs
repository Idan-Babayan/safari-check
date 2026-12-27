// A turn that shuts the picture brings the reader back to it: at once, at once and again 0.7s later, or only later? Where is the picture after the turn, and after the turn back?
if (!/^ios/.test(process.env.PHONE)) process.exit();
const P = await import('../rig/ios.mjs'), { lab, sleep } = await import('../rig/steps.mjs'), { sites } = await import('../rig/sites.mjs');
await P.start(); console.log(P.name); const L = lab(P, process.env.OUT), S = await sites(P, ['b', 'b2', 'b3']), IMG = 'starlight-image-zoom-zoomable img', page = '/hackthebox/easy/busqueda/', all = {};
const seen = () => P.js((q) => { const b = document.querySelector(q).getBoundingClientRect(); return { y: Math.round(visualViewport.pageTop), middle: Math.round(b.y + b.height / 2), of: innerHeight, inView: b.top > -b.height / 2 && b.bottom < innerHeight + b.height / 2 }; }, IMG);
for (const [name, b] of [['at once', 'b'], ['at once and later', 'b2'], ['later alone', 'b3']]) for (const way of ['left', 'right']) try {
  L.tagged(`${name}, ${way}: `); await L.face('upright'); await L.visit(S[b] + page, 1500); await L.bring(IMG, 0.45); await L.corner(); const a = await seen();
  await L.step('opened', () => L.tap(IMG), { photo: false }); await L.step('pinched', () => L.pinch(200, 430, 90, 230), { photo: false });
  await L.step('turned', () => L.face(way), { settle: 2200 }); const side = await seen(); await L.face('upright'); await L.step('turned back', async () => {}, { settle: 1800 }); const end = await seen();
  const t = (o) => `y ${o.y}, picture's middle at ${o.middle} of ${o.of}${o.inView ? '' : ' OUT OF VIEW'}`; (all[name] ??= []).push(`${way}: before ${t(a)}; turned ${t(side)}; back ${t(end)}`);
} catch (e) { console.log(`BROKE ${name} ${way}: ${e.message.slice(0, 200)}`); }
for (const [k, v] of Object.entries(all)) console.log(`BACK ${k}: ${v.join(' | ')}`);
process.exit();
