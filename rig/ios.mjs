// An iPhone simulator with Safari itself in it. Fingers are put on the glass by XCTest, through WebDriverAgent, so they reach Safari as real touches do and its bars
// answer them. The page is read through Safari's own Web Inspector connection, through Appium, so a live site is read as it is served.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';

const APPIUM = 'http://127.0.0.1:4723', WDA = 'http://127.0.0.1:8100', KEEP = 'session.json';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const info = JSON.parse(readFileSync('phone.json', 'utf8'));
const simctl = (...a) => execFileSync('xcrun', ['simctl', ...a], { encoding: 'utf8', timeout: 300000, maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] });
const call = async (base, method, path, body, ms = 240000) => {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(ms) });
  const j = await r.json().catch(() => ({})), v = j.value;
  if (v && typeof v === 'object' && v.error) throw new Error(`${method} ${path.replace(/[0-9A-F-]{30,}/gi, '..')}: ${v.error}: ${String(v.message).slice(0, 400)}`);
  return v;
};

let session = existsSync(KEEP) ? JSON.parse(readFileSync(KEEP, 'utf8')).id : null, wda = null;
const appium = (method, path, body, ms) => call(APPIUM, method, `/session/${session}${path}`, body, ms);
const onPhone = async (method, path, body, ms) => { if (!wda) wda = (await (await fetch(`${WDA}/status`)).json()).sessionId; return call(WDA, method, `/session/${wda}${path}`, body, ms); };

// A Mac that has just booted a phone is swamped for minutes. Wait for Appium to listen, then for the load to come down, but not for ever.
const calm = async (say) => {
  const t = Date.now(); let told = 0;
  for (;;) { try { if ((await fetch(`${APPIUM}/status`, { signal: AbortSignal.timeout(20000) })).ok) break; } catch {} if (Date.now() - t > 900000) throw new Error('Appium never listened'); await sleep(3000); }
  while (loadavg()[0] > 40 && Date.now() - t < Number(process.env.CALM ?? 600) * 1000) { if (Date.now() - told > 60000) { told = Date.now(); say(`load ${loadavg()[0].toFixed(0)}, waiting`); } await sleep(5000); }
  say(`Appium listens, load ${loadavg()[0].toFixed(0)} after ${((Date.now() - t) / 1000).toFixed(0)}s`);
};
export const start = async (say = console.log) => {
  await calm(say);
  // The session may outlive the agent that puts the fingers on the glass, which dies after an hour or two: both have to answer.
  if (session) { try { await appium('GET', '/context', undefined, 30000); const s = await (await fetch(`${WDA}/status`, { signal: AbortSignal.timeout(20000) })).json(); if (!s.value?.ready && !s.sessionId) throw new Error('the agent is not ready'); await awake(say); return; } catch (e) { say('the old session is gone: ' + e.message.slice(0, 120)); await call(APPIUM, 'DELETE', `/session/${session}`, undefined, 60000).catch(() => {}); session = null; wda = null; } }
  const caps = {
    platformName: 'iOS', browserName: 'Safari', 'appium:automationName': 'XCUITest', 'appium:udid': info.id, 'appium:platformVersion': info.ios, 'appium:deviceName': info.kind,
    'appium:usePreinstalledWDA': true, 'appium:prebuiltWDAPath': `${process.cwd()}/wda/WebDriverAgentRunner-Runner.app`, 'appium:noReset': true, 'appium:newCommandTimeout': 0,
    'appium:wdaLaunchTimeout': 900000, 'appium:wdaConnectionTimeout': 900000, 'appium:simulatorStartupTimeout': 900000, 'appium:webviewConnectTimeout': 120000, 'appium:webviewConnectRetries': 30,
    'appium:waitForIdleTimeout': 0, 'appium:reduceMotion': false, 'appium:isHeadless': false, 'appium:simulatorTracePointer': true, 'appium:safariInitialUrl': process.env.FIRST ?? 'https://dev.idanlab.pages.dev/favicon.svg', 'appium:connectHardwareKeyboard': false,
  };
  const t = Date.now(), v = await call(APPIUM, 'POST', '/session', { capabilities: { alwaysMatch: caps, firstMatch: [{}] } }, 1500000);
  session = v.sessionId; writeFileSync(KEEP, JSON.stringify({ id: session }));
  say(`session after ${((Date.now() - t) / 1000).toFixed(0)}s`);
  await appium('POST', '/appium/settings', { settings: { animationCoolOffTimeout: 0, waitForIdleTimeout: 0 } }).catch((e) => say('settings: ' + e.message));
  await sleep(8000); say((await tidy()) ? "Safari's tip was put away" : 'no tip');
};
// A new phone's Safari lays a tip over its first page, sometimes over a later one, and the next tap goes to that. It is put away before anything is measured.
export const tidy = async () => {
  const tip = await find('predicate string', "type == 'XCUIElementTypeButton' AND name == 'xmark.circle.fill'").catch(() => []); if (!tip.length) return false;
  const r = await rect(tip[0]); await fingers([[0, r.x + r.width / 2, r.y + r.height / 2], [70, r.x + r.width / 2, r.y + r.height / 2]]); await sleep(2000); return true;
};
export const end = async () => { if (session) await appium('DELETE', '').catch(() => {}); session = null; };

// Script in the page. A function is sent as text, with its arguments.
export const js = async (f, ...args) => {
  const script = typeof f === 'function' ? `return (${f}).apply(null, arguments)` : f;
  for (let i = 0; ; i++) { try { return await appium('POST', '/execute/sync', { script, args }, 120000); } catch (e) { if (i >= 2 || !/no such window|not connected|timed? ?out|context|closed/i.test(e.message)) throw e; await sleep(1500); await web(); } }
};
export const contexts = () => appium('GET', '/contexts');
export const web = async () => { const c = (await contexts()).filter((x) => x.startsWith('WEBVIEW')); if (!c.length) throw new Error('no page to talk to'); await appium('POST', '/context', { name: c.at(-1) }); return c; };
export const open = async (url) => { await appium('POST', '/url', { url }, 180000); };
export const native = (method, path, body, ms) => onPhone(method, path, body, ms);

// Safari itself can be gone: on a swamped Mac iOS kills an app that is slow to step aside for another. Then it is started again and asked for its page.
export const awake = async (say = console.log) => {
  const answers = () => appium('POST', '/execute/sync', { script: 'return 1', args: [] }, 20000); try { await answers(); return; } catch (e) { say('Safari does not answer: ' + e.message.slice(0, 100)); }
  await onPhone('POST', '/wda/apps/activate', { bundleId: 'com.apple.mobilesafari' });
  for (let i = 0; i < 20; i++) { await sleep(3000); try { await web(); await answers(); say('Safari is back'); return; } catch {} } throw new Error('Safari did not come back');
};
// The app that fingers and questions go to. Left alone the agent insists on Safari, and says that it crashed when it is only behind another app.
export const front = async (bundleId) => { await appium('POST', '/appium/settings', { settings: { defaultActiveApplication: bundleId ?? 'auto' } }); };

// Fingers. Each is a list of [ms from the start, x, y] in points of the screen; they go down at the first and lift after the last.
export const fingers = async (...tracks) => {
  const px = Math.round;
  const last = Math.max(...tracks.flat(Array.isArray(tracks[0][0][0]) ? 2 : 1).map((q) => q[0]));
  const actions = tracks.map((track, i) => {
    const strokes = Array.isArray(track[0][0]) ? track : [track], a = []; let t = 0;
    for (const stroke of strokes) {
      const [t1, x1, y1] = stroke[0]; if (t1 > t) a.push({ type: 'pause', duration: Math.round(t1 - t) }); t = t1;
      a.push({ type: 'pointerMove', duration: 0, x: px(x1), y: px(y1) }, { type: 'pointerDown', button: 0 });
      let [lx, ly] = [x1, y1];
      for (const [at, x, y] of stroke.slice(1)) { a.push(x === lx && y === ly ? { type: 'pause', duration: Math.round(at - t) } : { type: 'pointerMove', duration: Math.round(at - t), x: px(x), y: px(y) }); [t, lx, ly] = [at, x, y]; }
      a.push({ type: 'pointerUp', button: 0 });
    }
    if (tracks.length > 1 && t < last) a.push({ type: 'pause', duration: Math.round(last - t) }); // UiAutomator2 wants every finger's account equally long
    return { type: 'pointer', id: `finger${i + 1}`, parameters: { pointerType: 'touch' }, actions: a };
  });
  await onPhone('POST', '/actions', { actions });
};
export const turn = async (way) => onPhone('POST', '/orientation', { orientation: { upright: 'PORTRAIT', left: 'LANDSCAPE', right: 'UIA_DEVICE_ORIENTATION_LANDSCAPERIGHT' }[way] });
export const facing = () => onPhone('GET', '/orientation');
// A key of the keyboard the simulator takes for the phone's: pressed on the Mac, with the Simulator in front (Appium's own keys reach iPads alone).
export const key = async (name) => {
  const code = { Escape: 53, ArrowDown: 125 }[name];
  execFileSync('osascript', ['-e', 'tell application "Simulator" to activate', '-e', 'delay 1', '-e', `tell application "System Events" to key code ${code}`], { encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] });
};
export const back = null;
// The keyboard on the screen: where it is, in points, or null when none shows. A session that took the Mac's keyboard for the phone's would never show one.
export const keyboard = async () => { const [id] = await find('predicate string', "type == 'XCUIElementTypeKeyboard'").catch(() => []); if (!id) return null; const r = await rect(id).catch(() => null); return r && r.height > 100 ? { x: r.x, y: r.y, w: r.width, h: r.height } : null; };
// Words typed with a finger on the keyboard of the screen. The agent has a way of its own to type, but the phone takes that for a hardware keyboard and puts the bar with the tick away.
export const type = async (text) => {
  const keys = new Map(); for (const m of (await source()).matchAll(/\bKey, 0x[0-9a-f]+, \{\{([\d.-]+), ([\d.-]+)\}, \{([\d.]+), ([\d.]+)\}\}.*? label: '(.|space)'/g)) { const [x, y, w, h] = m.slice(1, 5).map(Number); if (w) keys.set(m[5].replace('space', ' '), [x + w / 2, y + h / 2]); }
  const lost = [...text].filter((c) => !keys.has(c)); if (lost.length) throw new Error(`no key on the screen for ${lost.join('')}: there are ${[...keys.keys()].join('')}`);
  await fingers([...text].map((c, i) => { const [x, y] = keys.get(c); return [[i * 190, x, y], [i * 190 + 60, x, y]]; }));
};
// Out of Safari to the home screen, and back into it.
export const leave = async () => { await call(WDA, 'POST', '/wda/homescreen', {}); };
export const comeBack = async () => { await onPhone('POST', '/wda/apps/activate', { bundleId: 'com.apple.mobilesafari' }); };
// Where the phone itself sees a thing: the search's field, or a button by its words. The address is a text field too, by another name.
export const seen = async (what) => {
  const ids = await find('predicate string', what === 'field' ? "type IN {'XCUIElementTypeTextField', 'XCUIElementTypeSearchField'} AND name != 'TabBarItemTitle'" : `type == 'XCUIElementTypeButton' AND label == '${what}'`);
  for (const id of ids.slice(0, 4)) { const r = await rect(id).catch(() => null); if (r?.height) return r; } return null;
};
// Where the phone itself sees the page's text field.
export const fieldOnScreen = async () => { const out = []; for (const id of (await find('predicate string', "type IN {'XCUIElementTypeTextField', 'XCUIElementTypeSearchField'}")).slice(0, 4)) { const r = await rect(id); out.push([r.x, r.y, r.width, r.height].map((n) => Math.round(n * 10) / 10).join(' ')); } return out; };
export const source = () => onPhone('GET', '/source?format=description', undefined, 600000);
export const find = async (using, value) => { const v = await onPhone('POST', '/elements', { using, value }, 300000); return v.map((e) => e.ELEMENT ?? Object.values(e)[0]); };
export const rect = (id) => onPhone('GET', `/element/${id}/rect`);
export const shot = async (file) => { simctl('io', info.id, 'screenshot', '--type=png', file); };
// The simulator films at full size, some 40 MB a minute. Small films travel: ffmpeg comes from PyPI once, and a film it cannot shrink stays as it is.
const squeeze = (file) => {
  try {
    const at = 'ffm/imageio_ffmpeg/binaries'; if (!existsSync(at)) execFileSync('python3', ['-m', 'pip', 'install', '--quiet', '--disable-pip-version-check', '--target', 'ffm', 'imageio-ffmpeg==0.8.2'], { timeout: 240000, stdio: 'pipe' });
    const bin = `${at}/${readdirSync(at).find((f) => f.startsWith('ffmpeg'))}`, small = file.replace('.mp4', '.small.mp4');
    execFileSync(bin, ['-y', '-loglevel', 'error', '-i', file, '-vf', 'scale=432:-2,fps=30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '29', '-an', '-movflags', '+faststart', small], { timeout: 400000, stdio: 'pipe' });
    if (statSync(small).size > 10000) renameSync(small, file);
  } catch (e) { console.log('the film stays large: ' + String(e.stderr ?? e.message).slice(0, 200)); }
};
export const film = async (file) => {
  const p = spawn('xcrun', ['simctl', 'io', info.id, 'recordVideo', '--codec=h264', '--force', file], { stdio: ['ignore', 'pipe', 'pipe'] });
  const started = new Promise((r) => { p.stderr.on('data', (b) => { if (/Recording started/.test(b)) r(); }); setTimeout(r, 20000); });
  const over = new Promise((r) => p.on('exit', r)); await started; const t = Date.now();
  return { t, stop: async () => { await sleep(400); p.kill('SIGINT'); await Promise.race([over, sleep(60000)]); if (existsSync(file)) squeeze(file); } };
};
// Out of Safari's tab overview, where a pinch in lands, and back to the page.
export const recover = async () => {
  const done = await find('predicate string', "type == 'XCUIElementTypeButton' AND (name == 'TabOverviewDoneButton' OR label == 'Done')").catch(() => []);
  if (done.length) { const r = await rect(done[0]); await fingers([[0, r.x + r.width / 2, r.y + r.height / 2], [70, r.x + r.width / 2, r.y + r.height / 2]]); } else await fingers([[0, 340, 811], [70, 340, 811]]);
  await sleep(2500); return done.length > 0;
};
export const screen = { w: 402, h: 874 };
export const name = `${info.kind}, iOS ${info.ios}`;
export { simctl, info };
