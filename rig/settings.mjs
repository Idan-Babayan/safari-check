// Safari's own settings, changed as a person would, in the Settings app of the simulator.
import * as P from './ios.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const by = (p) => P.find('predicate string', p).catch(() => []);
const press = async (r) => { await P.fingers([[0, r.x + r.width / 2, r.y + r.height / 2], [70, r.x + r.width / 2, r.y + r.height / 2]]); await sleep(1500); };
const swipe = async () => { await P.fingers([[0, 200, 640], [40, 200, 640], [340, 200, 260], [600, 200, 260]]); await sleep(900); };
// Where a thing is once the list has come to rest: an element found while it still moves is stale by the time it is pressed, so its place is asked for twice and pressed as a place.
const place = async (p) => { for (const id of await by(p)) { const r = await P.rect(id).catch(() => null); if (r && r.y > 110 && r.y + r.height < 800 && r.height) return r; } return null; };
const seek = async (p, times = 14) => { for (let i = 0; i < times; i++) { let r = await place(p); if (r) { await sleep(900); r = await place(p); if (r) return r; } await swipe(); } return null; };
// layout: Compact, Bottom or Top.
export const tabs = async (layout, say, OUT) => {
  await P.front('com.apple.Preferences'); try { await choose(layout, say, OUT); } finally { await P.front(null); }
  await P.native('POST', '/wda/apps/activate', { bundleId: 'com.apple.mobilesafari' }); await sleep(3000); await P.awake(say);
};
const choose = async (layout, say, OUT) => {
  P.simctl('openurl', P.info.id, 'App-prefs:com.apple.mobilesafari'); await sleep(5000); await P.shot(`${OUT}/settings-opened.png`);
  let id = await seek(`(label == '${layout}' OR label BEGINSWITH '${layout},') AND type IN {'XCUIElementTypeButton','XCUIElementTypeCell','XCUIElementTypeStaticText','XCUIElementTypeImage'}`, 8);
  if (!id) {
    say('not there yet: by hand, Apps then Safari'); await P.native('POST', '/wda/apps/terminate', { bundleId: 'com.apple.Preferences' }).catch(() => {}); await P.native('POST', '/wda/apps/launch', { bundleId: 'com.apple.Preferences' }); await sleep(4000);
    for (const name of ['Apps', 'Safari']) { const c = await seek(`label == '${name}' AND type IN {'XCUIElementTypeButton','XCUIElementTypeCell','XCUIElementTypeStaticText'}`, 16); if (!c) { await P.shot(`${OUT}/settings-no-${name}.png`); throw new Error('no ' + name + ' in Settings'); } await press(c); await sleep(1500); }
    // iOS 27 has the words a second time, at a place that means nothing, so the button is looked for first.
    id = (await seek(`type == 'XCUIElementTypeButton' AND label == '${layout}'`, 14)) ?? (await seek(`label == '${layout}' OR label BEGINSWITH '${layout},'`, 14));
  }
  if (!id) { await P.shot(`${OUT}/settings-no-${layout}.png`); throw new Error('no ' + layout + ' in Safari\'s settings'); }
  await press(id); await P.shot(`${OUT}/settings-${layout}.png`); say(`Safari's tabs: ${layout}`);
};
