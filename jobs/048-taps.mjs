// Does a tap always shut B's picture after a gesture, and never anything but a tap? One page, round after round: open, pinch, drag, tap. Every tap that brought no click, and every
// click that B stopped, is told. The gestures differ from round to round, as a hand's do.
const P = await (process.env.PHONE === 'android' ? import('../rig/android.mjs') : import('../rig/ios.mjs')), { lab, sleep } = await import('../rig/steps.mjs'), { sites } = await import('../rig/sites.mjs');
await P.start(); console.log(P.name); const L = lab(P, process.env.OUT), S = await sites(P, ['b']), IMG = 'starlight-image-zoom-zoomable img', W = P.screen.w, H = P.screen.h; let failed = 0, early = 0, stopped = 0, silent = 0, again = 0, rounds = Number(process.env.ROUNDS ?? 25);
await L.face('upright'); await L.visit(S.b + '/hackthebox/easy/busqueda/', 1500); await L.bring(IMG, 0.45); await L.corner();
let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + ((b - a) * seed) / 2147483647; };
for (let i = 1; i <= rounds; i++) try {
  await L.tap(IMG); await sleep(800); await P.js('return __rec.take()'); if ((await L.state()).pic !== 'open') { console.log(`round ${i}: the picture did not open`); await sleep(600); continue; }
  const x = W / 2 + rnd(-70, 70), y = H * 0.46 + rnd(-80, 80), kind = i % 5; let did = '';
  if (kind !== 0) { const to = rnd(150, 300); await L.pinch(x, y, rnd(70, 110), to, { angle: rnd(20, 160), ms: rnd(180, 700), hold: rnd(0, 120) }); did += `pinch to ${to.toFixed(0)}, `; await sleep(rnd(120, 700)); }
  if (kind === 2 || kind === 3) { const dx = rnd(-120, 120), dy = rnd(-160, 160); await L.drag(x - dx / 2, y - dy / 2, x + dx / 2, y + dy / 2, rnd(90, 420)); did += `drag ${dx.toFixed(0)},${dy.toFixed(0)}, `; await sleep(rnd(120, 700)); }
  if (kind === 4) { const d = rnd(9, 26); await L.drag(x, y, x + d, y, 220, 60); did += `a slip of ${d.toFixed(0)}px, `; await sleep(rnd(200, 700)); }
  const mid = await L.state(), a = await P.js('return __rec.take()'); stopped += a.filter((e) => e.e === 'STOPPED').length;
  if (mid.pic !== 'open') { early++; console.log(`round ${i}: SHUT TOO EARLY after ${did}by ${a.find((e) => e.e === 'PICTURE CLOSES')?.by}`); await sleep(500); continue; }
  await P.fingers([[0, x, y], [70, x, y]]); await sleep(900); const end = await L.state(), b = await P.js('return __rec.take()'), swallowed = b.filter((e) => e.e === 'STOPPED').length, clicks = b.filter((e) => e.e === 'click').length;
  if (end.pic !== 'shut') { failed++; if (swallowed) again++; else if (!clicks) silent++; console.log(`round ${i}: THE TAP DID NOT SHUT IT after ${did}clicks ${clicks}, stopped ${swallowed}: ${b.map((e) => `${e.t} ${e.e}`).join(', ')}`); await P.fingers([[0, x, y], [70, x, y]]); await sleep(900); console.log(`   a second tap: picture ${(await L.state()).pic}`); await P.js('return __rec.take()'); }
} catch (e) { console.log(`round ${i} BROKE: ${e.message.slice(0, 160)}`); }
const s = await L.state(); console.log(`TAPS ${rounds} rounds: shut too early ${early}, tap did not shut it ${failed} (B stopped the click ${again}, the browser sent none ${silent}), clicks after a gesture that B stopped ${stopped}; the writeup at y ${s.y}, zoom ${s.zoom}`); process.exit();
