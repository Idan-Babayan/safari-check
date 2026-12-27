// Does Chrome for Android itself leave out the click of a tap that follows a fast drag on an element with touch-action: none? A page with nothing of the site on it.
const P = await import('../rig/android.mjs'), { serve } = await import('../rig/serve.mjs'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await P.start(); console.log(P.name); await serve({ port: 4609, name: 'plain', root: 'rig/plain' }); P.adb('reverse', 'tcp:4609', 'tcp:4609'); await P.open('http://localhost:4609/'); await sleep(1500);
const count = () => P.js('return { ...n }');
for (const [what, ms] of [['no drag', 0], ['a drag in 90ms', 90], ['a drag in 200ms', 200], ['a drag in 400ms', 400], ['a drag in 200ms, held at its end', -200]]) {
  const out = [];
  for (const wait of ms ? [150, 400, 800, 1600, 2500] : [500]) { let clicks = 0; const N = 8; for (let i = 0; i < N; i++) { if (ms) { const t = Math.abs(ms); await P.fingers(ms > 0 ? [[0, 205, 600], [20, 205, 600], [20 + t, 205, 380]] : [[0, 205, 600], [20, 205, 600], [20 + t, 205, 380], [220 + t, 205, 380]]); await sleep(wait); } const a = await count(); await P.fingers([[0, 200, 450], [60, 200, 450]]); await sleep(450); const b = await count(); if (b.click > a.click) clicks++; } out.push(`${wait}ms later ${clicks}/${N}`); }
  console.log(`PLAIN ${what}, then a tap: clicks ${out.join(', ')}`);
}
process.exit();
