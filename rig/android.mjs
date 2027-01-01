// An Android phone with Chrome in it. Fingers are injected by Android itself, through Appium's UiAutomator2 server, so Chrome's bars answer them as they answer a hand.
// The page is read through Chrome's own DevTools socket. Points are the screen's density independent pixels, as an iPhone's are its points.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const APPIUM = 'http://127.0.0.1:4723', KEEP = 'session.json', DEVTOOLS = 9333, ADB = process.env.ANDROID_HOME ? `${process.env.ANDROID_HOME}/platform-tools/adb` : 'adb';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const info = JSON.parse(readFileSync('phone.json', 'utf8'));
export const adb = (...a) => execFileSync(ADB, a, { encoding: 'utf8', timeout: 120000, maxBuffer: 1e8 });
const density = Number(/(\d+)\s*$/.exec(adb('shell', 'wm', 'density').trim())[1]) / 160;
let session = existsSync(KEEP) ? JSON.parse(readFileSync(KEEP, 'utf8')).id : null;
const call = async (method, path, body, ms = 240000) => {
  const r = await fetch(APPIUM + path, { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(ms) });
  const v = (await r.json().catch(() => ({}))).value; if (v && typeof v === 'object' && v.error) throw new Error(`${method} ${path.replace(/[0-9a-f-]{30,}/gi, '..')}: ${v.error}: ${String(v.message).slice(0, 400)}`); return v;
};
const appium = (method, path, body, ms) => call(method, `/session/${session}${path}`, body, ms);

export const start = async (say = console.log) => {
  if (session) { try { await appium('GET', '/context', undefined, 30000); await connect(say); return tidy(say); } catch { say('the old session is gone'); session = null; } }
  const t = Date.now(), v = await call('POST', '/session', { capabilities: { alwaysMatch: {
    platformName: 'Android', 'appium:automationName': 'UiAutomator2', 'appium:udid': 'emulator-5554', 'appium:noReset': true, 'appium:newCommandTimeout': 0, 'appium:adbExecTimeout': 120000, 'appium:uiautomator2ServerLaunchTimeout': 180000,
    'appium:uiautomator2ServerInstallTimeout': 180000, 'appium:autoLaunch': false, 'appium:skipDeviceInitialization': false, 'appium:settings[waitForIdleTimeout]': 0, 'appium:settings[actionAcknowledgmentTimeout]': 0 }, firstMatch: [{}] } }, 600000);
  session = v.sessionId; writeFileSync(KEEP, JSON.stringify({ id: session })); say(`session after ${((Date.now() - t) / 1000).toFixed(0)}s`);
  adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', process.env.FIRST ?? 'https://dev.idanlab.pages.dev/favicon.svg', 'com.android.chrome');
  await sleep(4000); await firstRun(say); await connect(say); await tidy(say);
};
// A new phone's Chrome asks who its owner is before it shows a page.
const firstRun = async (say) => {
  for (let i = 0; i < 40; i++) {
    const [no] = await find('xpath', '//*[@text="Stay signed out" or @text="Use without an account"]').catch(() => []);
    if (no) { await appium('POST', `/element/${no}/click`, {}); say("Chrome's first question was answered"); await sleep(4000); return; }
    // A Chrome that has its page already asked long ago.
    try { adb('forward', `tcp:${DEVTOOLS}`, 'localabstract:chrome_devtools_remote'); if ((await (await fetch(`http://127.0.0.1:${DEVTOOLS}/json/list`, { signal: AbortSignal.timeout(5000) })).json()).some((t) => t.type === 'page' && /^http/.test(t.url))) return; } catch {}
    await sleep(1500);
  }
  say('Chrome showed neither its question nor a page');
};
// Chrome's own cards over the page (its notifications, a tip) are answered no.
export const tidy = async (say = console.log) => {
  for (let i = 0; i < 4; i++) { const no = await find('xpath', '//*[@text="No thanks" or @text="Not now" or @text="Got it" or @text="Close" or @text="Dismiss"]').catch(() => []); if (!no.length) return; await appium('POST', `/element/${no[0]}/click`, {}).catch(() => {}); say("a card of Chrome was put away"); await sleep(1200); }
};
export const end = async () => { if (session) await appium('DELETE', '').catch(() => {}); session = null; };

let socket = null, last = 'https://dev.idanlab.pages.dev/favicon.svg';
const connect = async (say) => {
  for (let i = 0; i < 30; i++) {
    try {
      adb('forward', `tcp:${DEVTOOLS}`, 'localabstract:chrome_devtools_remote');
      const tabs = (await (await fetch(`http://127.0.0.1:${DEVTOOLS}/json/list`, { signal: AbortSignal.timeout(5000) })).json()).filter((t) => t.type === 'page'), tab = tabs[0];
      const ws = new WebSocket(tab.webSocketDebuggerUrl.replace(/^ws:\/\/[^/]+/, `ws://127.0.0.1:${DEVTOOLS}`)); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
      const wait = new Map(); let n = 0;
      ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { const [r, j] = wait.get(d.id); wait.delete(d.id); d.error ? j(new Error(d.error.message)) : r(d.result); } };
      ws.onclose = () => { if (socket && socket.ws === ws) socket = null; for (const [, j] of wait.values()) j(new Error('the page went away')); wait.clear(); };
      socket = { ws, send: (method, params = {}, ms = 60000) => new Promise((r, j) => { const id = ++n; wait.set(id, [r, j]); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => { if (wait.delete(id)) j(new Error(`${method} timed out`)); }, ms); }) };
      await socket.send('Runtime.enable'); await socket.send('Page.enable'); return;
    } catch (e) {
      if (i === 29) throw e; if (i % 10 === 9) say(`no page yet: ${e.message}`);
      // Chrome sometimes dies back to the launcher, which does not even turn. It is started again.
      if (i === 5 || i === 17) { say('Chrome is gone: started again'); adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', last, 'com.android.chrome'); await sleep(3000); }
      await sleep(1000);
    }
  }
};
export const js = async (f, ...args) => {
  if (!socket) await connect(console.log);
  const code = typeof f === 'function' ? `(${f}).apply(null, ${JSON.stringify(args)})` : `(function () { ${f}\n }).apply(null, ${JSON.stringify(args)})`;
  const r = await socket.send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value;
};
export const web = async () => { if (!socket) await connect(console.log); };
// Another site gets another renderer (its Cross-Origin-Opener-Policy says so), and with it a new DevTools page: ask again until the new page answers.
export const open = async (url) => {
  last = url; if (!socket) await connect(console.log);
  const host = new URL(url).host; await socket.send('Page.navigate', { url }, 20000).catch(() => {});
  for (let i = 0; i < 80; i++) { await sleep(500); try { if (await js((h) => document.readyState === 'complete' && location.host === h, host)) return; } catch { socket = null; } }
  throw new Error('did not load: ' + url);
};
// The pages that follow come as to someone who was never here, with nothing of the site kept, until it is told to stop.
export const fresh = async (on) => { if (!socket) await connect(console.log); if (on) await socket.send('Network.enable'); await socket.send('Network.setCacheDisabled', { cacheDisabled: on }); if (!on) await socket.send('Network.disable'); };

export const fingers = async (...tracks) => {
  const px = (v) => Math.round(v * density);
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
  await appium('POST', '/actions', { actions });
};
// The display is turned by the system, as the phone's own sensor would ask it to. UiAutomator2 holds the rotation while it runs, so it is the one asked.
export const turn = async (way) => {
  const z = { upright: 0, left: 90, right: 270 }[way], now = () => Number(/mCurrentRotation=ROTATION_(\d+)/.exec(adb('shell', 'dumpsys', 'window', 'displays'))?.[1]);
  if (now() === z) return; await appium('POST', '/rotation', { x: 0, y: 0, z }).catch((e) => console.log('rotation: ' + e.message.slice(0, 160)));
  for (let i = 0; i < 20 && now() !== z; i++) await sleep(300); if (now() !== z) { adb('shell', 'settings', 'put', 'system', 'user_rotation', String(z / 90)); await sleep(1500); } if (now() !== z) throw new Error(`the phone did not turn ${way}: it is at ${now()}`); await sleep(1200);
};
export const facing = async () => adb('shell', 'settings', 'get', 'system', 'user_rotation').trim();
export const key = async (name) => { adb('shell', 'input', 'keyevent', { Escape: '111' }[name]); };
export const back = async (times = 1) => { adb('shell', 'input', 'keyevent', ...Array(times).fill('4')); };
// Out of Chrome's tab overview, where a finger too high on the screen can land, and back to the page.
export const recover = async () => { adb('shell', 'input', 'keyevent', '4'); await sleep(2000); return true; };
// Whether the keyboard is on the screen. The emulator has a hardware one, so Android is told to show its own all the same (boot-android.sh).
export const keyboard = async () => (/mInputShown=true/.test(adb('shell', 'dumpsys', 'input_method')) ? { shown: true } : null);
export const type = async (text) => { adb('shell', 'input', 'text', text.replace(/ /g, '%s')); };
// The keys on the screen for keys.mjs, each with its middle in points, by the letter it writes or by its name. Gboard tells a letter in a key's own words or, as with a dash, in the words on the key,
// which come first, and an emoji at the end of its words. UiAutomator2 leaves a keyboard out unless it is asked for every window.
const KEYS = { key_pos_ime_action: 'Go', key_pos_del: 'Delete', key_pos_space: ' ', key_pos_switch_to_symbol: 'signs', key_pos_back_to_prime: 'letters', key_pos_switch_to_next_language: 'emoji', input_method_nav_ime_switcher: 'next' };
const plain = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&(amp|lt|gt|quot);/g, (_, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"' })[n]), single = (s) => [...new Intl.Segmenter().segment(s)].length === 1;
export const keys = async () => {
  const every = (on) => appium('POST', '/appium/settings', { settings: { enableMultiWindows: on } }), list = []; await every(true); const all = await source().finally(() => every(false));
  for (const [node] of all.matchAll(/<[\w.$]+ [^>]*package="com\.google\.android\.inputmethod\.latin"[^>]*>/g)) {
    const of = (name) => plain(new RegExp(` ${name}="([^"]*)"`).exec(node)?.[1] ?? ''), [x1, y1, x2, y2] = of('bounds').match(/\d+/g).map(Number), on = of('text') || of('content-desc');
    if (of('clickable') === 'true') list.push({ id: of('resource-id').split('/').at(-1), at: [(x1 + x2) / 2 / density, (y1 + y2) / 2 / density], words: [of('content-desc').split(' ').at(-1)] }); else if (on && list.length) list.at(-1).words.push(on);
  }
  return new Map(list.map(({ id, at, words }) => [KEYS[id] ?? words.slice(0, 2).find(single), at]).filter(([name]) => name));
};
// More languages for the keyboard beside English, as a reader has who writes them too, or none. It takes them from the phone, and Android can tell one app other languages than the rest.
export const languages = async (...more) => { adb('shell', 'cmd', 'locale', 'set-app-locales', 'com.google.android.inputmethod.latin', '--user', '0', ...(more.length ? ['--locales', ['en-US', ...more].join()] : [])); };
export const leave = async () => { adb('shell', 'input', 'keyevent', '3'); };
export const comeBack = async () => { adb('shell', 'monkey', '-p', 'com.android.chrome', '-c', 'android.intent.category.LAUNCHER', '1'); };
// Where the phone itself sees a thing of the page: the search's field, or a control by its words. (Chrome tells Android's accessibility what is on the page.)
export const seen = async (what) => { const [id] = await find('xpath', what === 'field' ? '//android.widget.EditText[not(contains(@resource-id, "url_bar"))]' : `//*[@text="${what}" or @content-desc="${what}"]`); return id ? rect(id) : null; };
export const find = async (using, value) => (await appium('POST', '/elements', { using, value })).map((e) => Object.values(e)[0]);
export const rect = async (id) => { const r = await appium('GET', `/element/${id}/rect`); return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v / density])); };
export const source = () => appium('GET', '/source');
export const shot = async (file) => { writeFileSync(file, execFileSync(ADB, ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8, timeout: 60000 })); };
export const film = async (file) => {
  adb('shell', 'rm', '-f', '/sdcard/film.mp4');
  const size = (await facing()) % 2 ? '1200x540' : '540x1200', p = spawn(ADB, ['shell', 'screenrecord', '--bit-rate', '6000000', '--size', size, '/sdcard/film.mp4']), over = new Promise((r) => p.on('exit', r)); await sleep(1500); const t = Date.now();
  return { t, stop: async () => { await sleep(500); try { adb('shell', 'pkill', '-INT', 'screenrecord'); } catch {} await Promise.race([over, sleep(20000)]); await sleep(1500); adb('pull', '/sdcard/film.mp4', file); } };
};
export const screen = { w: 1080 / density, h: 2400 / density };
export const name = `${info.kind}, Android ${info.android}, Chrome ${info.chrome}`;
export { info, density };
