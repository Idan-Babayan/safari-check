// Two details of B. How far does a wide pinch go (this picture is 1920 pixels wide), and what does the browser say of the copy's own size? And after a turn there and back,
// where is the picture and where is the writeup, on B and on today's build?
const P = await (process.env.PHONE === 'android' ? import('../rig/android.mjs') : import('../rig/ios.mjs')), { lab, sleep } = await import('../rig/steps.mjs'), { sites } = await import('../rig/sites.mjs');
await P.start(); console.log(P.name); const L = lab(P, process.env.OUT), S = await sites(P, ['dev', 'b']), IMG = 'starlight-image-zoom-zoomable img', page = '/hackthebox/easy/busqueda/', all = {}, H = P.screen.h, W = P.screen.w;
const seen = () => P.js((q) => { const b = document.querySelector(q).getBoundingClientRect(); return { y: Math.round(visualViewport.pageTop), middle: Math.round(b.y + b.height / 2), of: innerHeight }; }, IMG);
L.tagged('wide pinch: '); await L.face('upright'); await L.visit(S.b + page, 1500); await L.bring(IMG, 0.45); await L.corner();
await P.js((q) => { window.__sizes = []; const t = performance.now(), look = () => { const c = document.querySelector('.starlight-image-zoom-dialog .starlight-image-zoom-image'); if (c) window.__sizes.push(`${Math.round(performance.now() - window.__t)}ms copy ${c.naturalWidth} complete ${c.complete}`); if (performance.now() - t < 12000) setTimeout(look, 250); }; new MutationObserver(() => { window.__t ??= performance.now(); }).observe(document.body, { attributeFilter: ['class'] }); look(); }, IMG);
await L.step('opened', () => L.tap(IMG), { photo: false }); await L.step('pinched wide', () => L.pinch(W / 2, H * 0.46, 60, 330, { hold: 200 })); const big = await L.box('.starlight-image-zoom-dialog .starlight-image-zoom-image');
console.log(`WIDE the picture went from ${await P.js((q) => document.querySelector('.starlight-image-zoom-dialog .starlight-image-zoom-image').offsetWidth, IMG)} to ${big.w.toFixed(0)}px, ${(big.w / (await P.js(() => document.querySelector('.starlight-image-zoom-dialog .starlight-image-zoom-image').offsetWidth))).toFixed(2)} times; the source is ${await P.js((q) => document.querySelector(q).naturalWidth, IMG)}px wide; ${(await P.js('return __sizes')).slice(0, 6).join(', ')}`);
for (const [name, b, big2] of [['B enlarged', 'b', true], ['today', 'dev', false]]) for (const way of ['left', 'right']) try {
  L.tagged(`${name}, ${way}: `); await L.face('upright'); await L.visit(S[b] + page, 1500); await L.bring(IMG, 0.45); await L.corner(); const a = await seen();
  await L.step('opened', () => L.tap(IMG), { photo: false }); if (big2) await L.step('pinched', () => L.pinch(W / 2, H * 0.49, 90, 230), { photo: false });
  await L.step('turned', () => L.face(way), { settle: 2000, photo: false }); const side = await seen(); await L.face('upright'); await L.step('turned back', async () => {}, { settle: 1600, photo: false }); const end = await seen();
  (all[name] ??= []).push(`${way}: y ${a.y}; turned, its middle at ${side.middle} of ${side.of}${side.middle < 0 || side.middle > side.of ? ' OUT OF VIEW' : ''}; back at y ${end.y}, ${end.y - a.y}px off, its middle at ${end.middle} of ${end.of}`);
} catch (e) { console.log(`BROKE ${name} ${way}: ${e.message.slice(0, 200)}`); }
for (const [k, v] of Object.entries(all)) console.log(`BACK ${k}: ${v.join(' | ')}`);
process.exit();
