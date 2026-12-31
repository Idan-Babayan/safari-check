// Where the Settings app says Safari's tab layouts are, at every stop on the way down and a moment later, and what Safari writes down when one is chosen. rig/settings.mjs walked past them once.
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import P from '../rig/phone.mjs';
process.env.CALM ??= '90';
const OUT = process.env.OUT, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(), say = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s ${s}`);
await P.start(say);

const DATA = `${homedir()}/Library/Developer/CoreSimulator/Devices/${P.info.id}/data`;
const sh = (f, ...a) => { try { return execFileSync(f, a, { encoding: 'utf8', timeout: 60000, maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return `! ${String(e.stderr || e.message).slice(0, 200)}`; } };
const plists = () => Object.fromEntries(sh('find', DATA, '-iname', '*safari*.plist', '-path', '*Preferences*').split('\n').filter(Boolean).map((f) => [f.replace(DATA, ''), sh('plutil', '-p', f).split('\n')]));
const change = (a, b) => { for (const f of Object.keys(b)) { const was = new Set(a[f] ?? []), is = new Set(b[f]); const gone = [...was].filter((l) => !is.has(l)), come = [...is].filter((l) => !was.has(l)); if (gone.length || come.length) say(`   ${f}\n      - ${gone.join('\n      - ')}\n      + ${come.join('\n      + ')}`); } };

const WORDS = /label: '(Top|Bottom|Compact|Tabs|Landscape Tab Bar)\b[^']*'/;
const lines = async () => (await P.source()).split('\n').filter((l) => WORDS.test(l)).map((l) => l.trim().replace(/0x[0-9a-f]+, /, '').slice(0, 220));
const asked = async (layout) => { const ids = await P.find('predicate string', `type == 'XCUIElementTypeButton' AND label == '${layout}'`).catch((e) => { say(`   find failed: ${e.message.slice(0, 160)}`); return []; }), at = []; for (const id of ids) { const r = await P.rect(id).catch((e) => ({ error: e.message.slice(0, 80) })); at.push(JSON.stringify(r)); } return `${ids.length} buttons ${at.join(' ')}`; };
const swipe = async (by = 380) => { await P.fingers([[0, 200, 640], [40, 200, 640], [340, 200, 640 - by], [600, 200, 640 - by]]); };
const press = async (r) => { await P.fingers([[0, r.x + r.width / 2, r.y + r.height / 2], [70, r.x + r.width / 2, r.y + r.height / 2]]); };
const place = async (p) => { for (const id of await P.find('predicate string', p).catch(() => [])) { const r = await P.rect(id).catch(() => null); if (r && r.y > 110 && r.y + r.height < 800 && r.height) return r; } return null; };

await P.front('com.apple.Preferences');
const toSafari = async () => {
  await P.native('POST', '/wda/apps/terminate', { bundleId: 'com.apple.Preferences' }).catch(() => {}); await P.native('POST', '/wda/apps/launch', { bundleId: 'com.apple.Preferences' }); await sleep(4000);
  for (const name of ['Apps', 'Safari']) { let r = null; for (let i = 0; i < 16 && !r; i++) { r = await place(`label == '${name}' AND type IN {'XCUIElementTypeButton','XCUIElementTypeCell','XCUIElementTypeStaticText'}`); if (r) { await sleep(900); r = await place(`label == '${name}' AND type IN {'XCUIElementTypeButton','XCUIElementTypeCell','XCUIElementTypeStaticText'}`); } if (!r) { await swipe(); await sleep(900); } } if (!r) throw new Error(`no ${name}`); await press(r); await sleep(3000); }
};

for (const round of [1, 2]) {
  await toSafari(); say(`== round ${round}: Safari's page, by hand`); await P.shot(`${OUT}/round-${round}-0.png`);
  for (let stop = 0; stop < 6; stop++) {
    if (stop) { await swipe(); await sleep(900); }
    say(`stop ${stop}, 0.9s after the swipe: Top, ${await asked('Top')}`); for (const l of await lines()) say(`      ${l}`);
    await sleep(3000); say(`stop ${stop}, seconds later: Top, ${await asked('Top')}`); if (stop < 4) await P.shot(`${OUT}/round-${round}-${stop}.png`);
  }
}

// What is written down for each layout. The row is found with small steps this time.
await toSafari();
for (const layout of ['Top', 'Bottom', 'Compact']) {
  let r = null; for (let i = 0; i < 16 && !r; i++) { r = await place(`type == 'XCUIElementTypeButton' AND label == '${layout}'`); if (!r) { await swipe(200); await sleep(1600); } }
  if (!r) { say(`${layout} was not found`); await P.shot(`${OUT}/no-${layout}.png`); await toSafari(); continue; }
  const before = plists(); say(`== ${layout} pressed at ${JSON.stringify(r)}, ${Object.keys(before).length} files looked at`); await press(r); await sleep(4000); await P.shot(`${OUT}/chosen-${layout}.png`); change(before, plists());
}
say(`files: ${Object.keys(plists()).join(' ')}`);
await P.front(null); await P.native('POST', '/wda/apps/activate', { bundleId: 'com.apple.mobilesafari' }); await sleep(3000); process.exit();
