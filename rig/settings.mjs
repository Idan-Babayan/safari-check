// Safari's own settings, changed as a person would, in the Settings app of the simulator.
import * as P from './ios.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const press = async (r) => { await P.fingers([[0, r.x + r.width / 2, r.y + r.height / 2], [70, r.x + r.width / 2, r.y + r.height / 2]]); await sleep(1500); };
// A list runs on after the finger here, by half as much again and more, so walking it in equal steps can step over a row. The phone also says where a row off the screen is, so the finger brings it by
// what is missing. A row counts once it lies clear of the bars above and below, twice at the same place. Buttons and cells alone are asked for: a word can stand in the phone's account a second time,
// at a place that means nothing. The trail is where the row was at every look, for the log.
let trail = [];
const row = (label) => `label == '${label}' AND type IN {'XCUIElementTypeButton', 'XCUIElementTypeCell'}`;
const look = async (label) => { for (const id of await P.find('predicate string', row(label)).catch(() => [])) { const r = await P.rect(id).catch(() => null); if (r?.height) return { ...r, mid: r.y + r.height / 2 }; } return null; };
const drag = async (by) => { const y = 450 + by / 2; await P.fingers([[0, 200, y], [40, 200, y], [400, 200, y - by], [900, 200, y - by]]); await sleep(900); };
const bring = async (label, tries = 24) => {
  let last = null; trail = [];
  for (let i = 0; i < tries; i++) {
    const r = await look(label); trail.push(r ? Math.round(r.mid) : '-');
    if (r && r.mid > 140 && r.mid < 760) { if (last !== null && Math.abs(last - r.mid) < 2) return r; last = r.mid; await sleep(700); continue; }
    last = null; await drag(r ? Math.max(-220, Math.min(220, r.mid - 450)) : i < tries / 2 ? 220 : -220);
  }
  return null;
};
// layout: Compact, Bottom or Top.
export const tabs = async (layout, say, OUT) => {
  await P.front('com.apple.Preferences'); try { await choose(layout, say, OUT); } finally { await P.front(null); }
  await P.native('POST', '/wda/apps/activate', { bundleId: 'com.apple.mobilesafari' }); await sleep(3000); await P.awake(say);
};
const choose = async (layout, say, OUT) => {
  const need = async (label) => { const r = await bring(label); if (!r) { await P.shot(`${OUT}/settings-no-${label}.png`); throw new Error(`no ${label} in Settings, looked for at ${trail.join(' ')}`); } await press(r); };
  P.simctl('openurl', P.info.id, 'App-prefs:com.apple.mobilesafari'); await sleep(5000);
  if (!(await P.find('predicate string', "type == 'XCUIElementTypeNavigationBar' AND name == 'Safari'").catch(() => [])).length) {
    say('Settings opens elsewhere: by hand, Apps then Safari'); await P.native('POST', '/wda/apps/terminate', { bundleId: 'com.apple.Preferences' }).catch(() => {}); await P.native('POST', '/wda/apps/launch', { bundleId: 'com.apple.Preferences' }); await sleep(4000);
    for (const name of ['Apps', 'Safari']) { await need(name); await sleep(1500); }
  }
  await need(layout); await P.shot(`${OUT}/settings-${layout}.png`); say(`Safari's tabs: ${layout} (its row at ${trail.join(' ')})`);
};
