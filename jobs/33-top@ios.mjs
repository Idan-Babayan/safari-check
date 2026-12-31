// The whole search test with Safari's tabs at the top, where the standing test asks only for the opening, on the preview.
import P from '../rig/phone.mjs';
import { tabs } from '../rig/settings.mjs';
import { tools } from '../rig/search-tools.mjs';
import { search } from '../rig/test-search.mjs';
process.env.CALM ??= '30'; const OUT = process.env.OUT, url = 'https://dev.idanlab.pages.dev/hackthebox/easy/busqueda/'; await P.start(); const T = tools(P, OUT), { say } = T.L;
await tabs('Top', say, OUT); const s = await T.ready(url, { y: 0, bar: 'large' }); say(`RESULT Top: corner ${T.corner().y.toFixed(0)}, ${s.large} high under the large bar`);
const r = await search(P, OUT, url, { only: /^(?!.*tab layouts)/, label: 'Top: ' }); say(`RESULT ${JSON.stringify(r)}`);
await tabs('Compact', say, OUT).catch((e) => say(`Compact was not put back: ${e.message.slice(0, 200)}`)); process.exit();
