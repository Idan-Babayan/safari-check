// Safari's tab layout, written where Safari keeps it, without the Settings app: opening that froze two Macs with iOS 26. PreferredCapsuleLayoutStyle was read off a phone whose layout had been chosen
// in Settings. What Safari made of it is told by its page: with the address at the top the page's corner lies lower, and with a bar of tabs at the bottom less of it shows.
import * as P from './ios.mjs';
const STYLE = { Compact: 0, Bottom: 1, Top: 2 }, KEY = 'PreferredCapsuleLayoutStyle', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = () => { try { return P.simctl('spawn', P.info.id, 'defaults', 'read', 'com.apple.mobilesafari', KEY).trim(); } catch { return 'nothing'; } };
export const tabs = async (layout, say) => {
  const was = read(); await P.native('POST', '/wda/apps/terminate', { bundleId: 'com.apple.mobilesafari' }).catch((e) => say('terminate: ' + e.message.slice(0, 120)));
  P.simctl('spawn', P.info.id, 'defaults', 'write', 'com.apple.mobilesafari', KEY, '-int', String(STYLE[layout])); await sleep(1500);
  await P.native('POST', '/wda/apps/activate', { bundleId: 'com.apple.mobilesafari' }); await sleep(5000); await P.awake(say); say(`Safari's tabs: ${layout}, written as ${read()} where it said ${was}`);
};
