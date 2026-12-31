// The tab layouts chosen from a cold Settings app, three times over, each proved by the page. Then the search test's own case of them, on the preview.
import P from '../rig/phone.mjs';
import { tabs } from '../rig/settings.mjs';
import { tools } from '../rig/search-tools.mjs';
import { search } from '../rig/test-search.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT, url = 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/'; await P.start(); const T = tools(P, OUT), { L } = T, { say } = L;
for (const round of [1, 2, 3]) {
  await P.native('POST', '/wda/apps/terminate', { bundleId: 'com.apple.Preferences' }).catch(() => {});
  for (const layout of ['Top', 'Bottom', 'Compact']) {
    const t = Date.now();
    try { await tabs(layout, say, OUT); const s = await T.ready(url, { y: 0, bar: 'large' }); say(`RESULT round ${round}, ${layout}: corner ${T.corner().y.toFixed(0)}, ${s.large} high under the large bar, ${((Date.now() - t) / 1000).toFixed(0)}s`); }
    catch (e) { say(`RESULT round ${round}, ${layout}: BROKE ${e.message.slice(0, 500)}`); await P.awake(say).catch(() => {}); }
  }
}
const r = await search(P, OUT, url, { only: /upright, from 0|tab layouts/ }); say(`RESULT ${JSON.stringify(r)}`); process.exit();
