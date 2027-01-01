// A theme button filmed, and the film read frame by frame on the Mac: the colour of the strip above the page, and of the page at some heights under the line, at the screen's own margins, where
// neither the clock and the icons nor any text stand. The film is read at full size, before anything squeezes it.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { sleep } from './steps.mjs';

const tool = () => {
  const at = 'ffm/imageio_ffmpeg/binaries'; if (!existsSync(at)) execFileSync('python3', ['-m', 'pip', 'install', '--quiet', '--disable-pip-version-check', '--target', 'ffm', 'imageio-ffmpeg==0.8.2'], { timeout: 240000, stdio: 'pipe' });
  return `${at}/${readdirSync(at).find((f) => f.startsWith('ffmpeg'))}`;
};
const median = (a) => a.sort((p, q) => p - q)[a.length >> 1];
export const filmed = async (P, L, OUT, name, act) => {
  const { say } = L, file = `${OUT}/${name}.mov`, corner = await L.corner(), bin = tool();
  const p = spawn('xcrun', ['simctl', 'io', P.info.id, 'recordVideo', '--codec=h264', '--force', file], { stdio: ['ignore', 'pipe', 'pipe'] }), over = new Promise((r) => p.on('exit', r));
  await new Promise((r) => { p.stderr.on('data', (b) => { if (/Recording started/.test(b)) r(); }); setTimeout(r, 20000); }); await sleep(900); await act(); await sleep(1200); p.kill('SIGINT'); await Promise.race([over, sleep(60000)]);
  const W = 402, H = 260, r = spawnSync(bin, ['-hide_banner', '-i', file, '-vf', `crop=iw:iw*${H}/${W}:0:0,scale=${W}:${H}:flags=area:in_color_matrix=bt709,showinfo`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 2e9, timeout: 240000 });
  const times = [...String(r.stderr).matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1])), px = r.stdout, size = W * H * 3, n = Math.floor(px.length / size), line = Math.round(corner.y); say(`${name}: ${n} frames, the line at ${line}`);
  const cols = []; for (let x = 3; x < 15; x++) cols.push(x, W - 1 - x);
  const band = (f, y0, y1) => [0, 1, 2].map((c) => { const v = []; for (let y = y0; y < y1; y++) for (const x of cols) v.push(px[f * size + (y * W + x) * 3 + c]); return median(v); });
  const rows = { strip: [6, line - 4], 'line-2': [line - 3, line - 1], 1: [line + 1, line + 3], 6: [line + 5, line + 8], 12: [line + 11, line + 14], 24: [line + 22, line + 27], 60: [line + 57, line + 63], 110: [Math.min(H - 7, line + 107), Math.min(H - 1, line + 113)] };
  let was = '', kept = 0; const all = [];
  for (let f = 0; f < n; f++) { const at = Object.fromEntries(Object.entries(rows).map(([k, [a, b]]) => [k, band(f, a, b)])), now = JSON.stringify(at), s = Object.entries(at).map(([k, v]) => `${k} ${v.join(',')}`).join(' | '); all.push({ t: times[f], ...at }); if (now !== was && kept < 140) { kept++; say(`   ${times[f]?.toFixed(3)}s ${s}`); } was = now; }
  // The worst moment: how far the strip was from the page just under the line, in any one frame, and for how long it was more than 6 levels.
  const far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]))); let most = 0, when = 0, long = 0; all.forEach((a, i) => { const d = far(a.strip, a[1]); if (d > most) { most = d; when = a.t; } if (d > 6) long += (all[i + 1]?.t ?? a.t) - a.t; });
  say(`RESULT ${name}: the strip and the page just under the line are at most ${most} levels apart (at ${when.toFixed(3)}s), more than 6 apart for ${(long * 1000).toFixed(0)}ms in all`); writeFileSync(`${OUT}/${name}.json`, JSON.stringify(all));
  // Pictures of the frames round the change, for the eye: the top of the screen, every one that differs.
  const moving = all.map((a, i) => (i && JSON.stringify(a) !== JSON.stringify({ ...all[i - 1], t: a.t }) ? i : -1)).filter((i) => i >= 0), pick = moving.filter((_, i) => i % Math.max(1, Math.ceil(moving.length / 24)) === 0).slice(0, 24);
  if (pick.length) spawnSync(bin, ['-hide_banner', '-loglevel', 'error', '-i', file, '-vf', `select='${pick.map((i) => `eq(n\\,${i})`).join('+')}',crop=iw:iw*230/402:0:0,scale=402:230:flags=area,tile=6x4:padding=6:color=gray`, '-fps_mode', 'passthrough', '-frames:v', '1', '-y', `${OUT}/${name}-frames.png`], { timeout: 120000 });
  spawnSync('rm', ['-f', file]); appendFileSync(`${OUT}/films.txt`, `${name} most ${most} at ${when} long ${long}\n`); return { most, long, n };
};
