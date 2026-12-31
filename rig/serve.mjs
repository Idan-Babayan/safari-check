// Serves builds of the site the way Cloudflare Pages does (index.html for a folder, 404.html, the headers in _headers), each on its own port, so each is
// its own origin. A build can be served with scripts of ours added, and with the recorder, whose lines are then printed here and kept in a file.
// Usage: node rig/serve.mjs <host> <port>:<name>:<dist folder>[:<added files, comma separated>[:record]] ...
import { createServer } from 'node:http';
import { appendFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.avif': 'image/avif', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
// The page's lines, four times a second and once more as it goes away.
const STREAM = `(() => { const id = Math.random().toString(36).slice(2, 6); let q = []; const send = () => { if (!q.length) return; const b = JSON.stringify({ id, page: location.pathname, lines: q }); q = []; if (!navigator.sendBeacon('/__log', b)) fetch('/__log', { method: 'POST', body: b, keepalive: true }); }; setInterval(send, 250); addEventListener('pagehide', send); __rec.stream((l) => q.push(l)); })();`;
// A file named *.module.js goes where a component's script does, after the writeup, as the module script a build makes of it. One that opens with
// "// in place of: some words" takes the place of the page's own script that holds those words, or two would run at once. A build writes a small script into the page and
// gives a larger one a file, so both are looked into. A page without that script is left alone. One that opens with "// in the head" goes to the head's end, where a build
// puts the small script of a component that Head.astro renders.
const MODULE = /\.module\.js$/, OWN = /<script type="module"(?: src="([^"]+)")?>((?:(?!<\/script>)[\s\S])*)<\/script>/g, text = (f) => readFileSync(existsSync(f) ? f : join(HERE, f), 'utf8');
const inPlace = (html, files, root) => {
  const body = (src, inside) => (src ? (existsSync(join(root, src)) ? readFileSync(join(root, src), 'utf8') : '') : inside);
  for (const f of (files ?? []).filter((n) => MODULE.test(n))) {
    const s = text(f), old = /^\/\/ in place of: (.+)/.exec(s)?.[1].trim(), tag = `<script type="module">${s}</script>`;
    html = old ? html.replace(OWN, (all, src, inside) => (body(src, inside).includes(old) ? tag : all)) : s.startsWith('// in the head') ? html.replace('</head>', () => `${tag}</head>`) : html.replace(/<footer\b/, (m) => `${tag} ${m}`);
  }
  return html;
};
const added = (files, record) => (files ?? []).filter((f) => !MODULE.test(f)).map((f) => { const s = text(f); return extname(f) === '.css' ? `<style>${s}</style>` : `<script>${s}</script>`; }).join('')
  + (record ? `<script>addEventListener('DOMContentLoaded', () => { ${readFileSync(join(HERE, 'recorder.js'), 'utf8')}\n;${STREAM} });</script>` : '');

// The headers Pages would send, from the build's own _headers, but for the one that needs https.
const headersOf = (root) => {
  const f = join(root, '_headers'), rules = []; if (!existsSync(f)) return () => [];
  for (const l of readFileSync(f, 'utf8').split(/\r?\n/)) { if (/^\s*(#|$)/.test(l)) continue; if (/^\S/.test(l)) rules.push({ path: l.trim(), set: [] }); else { const i = l.indexOf(':'); rules.at(-1).set.push([l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/;?\s*upgrade-insecure-requests/, '')]); } }
  return (path) => rules.filter((r) => (r.path.endsWith('*') ? path.startsWith(r.path.slice(0, -1)) : path === r.path)).flatMap((r) => r.set);
};

// `guard` says who may ask at all, `start` where the bare address leads.
export const serve = ({ host = '127.0.0.1', port, name, root, files, record, log = () => {}, guard, start }) => new Promise((ok, no) => {
  root = normalize(root); const heads = headersOf(root);
  const s = createServer(async (q, r) => {
    if (guard && !guard(q)) { q.socket.destroy(); return; }
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (start && path === '/') { r.statusCode = 302; r.setHeader('location', start); r.end(); return; }
    if (path === '/__log') { let b = ''; for await (const c of q) b += c; r.statusCode = 204; r.end(); try { const d = JSON.parse(b); for (const l of d.lines) log(name, d.id, d.page, l, q.socket.remoteAddress); } catch {} return; }
    let f = join(root, normalize(path)); if (f !== root && !f.startsWith(root.endsWith(sep) ? root : root + sep)) { r.statusCode = 400; r.end(); return; }
    if (existsSync(f) && statSync(f).isDirectory()) { if (!path.endsWith('/')) { r.statusCode = 308; r.setHeader('location', path + '/'); r.end(); return; } f = join(f, 'index.html'); }
    if (!existsSync(f) || /[\\/]_headers$/.test(f)) { r.statusCode = 404; f = join(root, '404.html'); if (!existsSync(f)) { r.end('not here'); return; } }
    const type = TYPES[extname(f)] ?? 'application/octet-stream'; let body = readFileSync(f);
    for (const [k, v] of heads(path)) r.setHeader(k, v);
    if (extname(f) === '.html') { body = inPlace(String(body).replace('</head>', () => added(files, record) + '</head>'), files, root); r.setHeader('cache-control', 'no-store'); }
    r.setHeader('content-type', type); r.end(q.method === 'HEAD' ? undefined : body);
  });
  s.on('error', no); s.listen(port, host, () => ok({ close: () => { s.close(); s.closeAllConnections(); } }));
});

if (process.argv[1] && normalize(process.argv[1]) === normalize(fileURLToPath(import.meta.url))) {
  const [host, ...sites] = process.argv.slice(2), file = process.env.LOG;
  const print = (name, id, page, l) => { const { t, e, ...rest } = l, line = `${new Date().toISOString().slice(11, 23)} ${name} ${id} ${page} ${(t / 1000).toFixed(2)}s ${e} ${JSON.stringify(rest)}`; console.log(line); if (file) appendFileSync(file, line + '\n'); };
  for (const site of sites) {
    const [, port, name, root, , files, , record] = /^(\d+):([^:]+):((?:[A-Za-z]:)?[^:]+)(:([^:]*))?(:(record))?$/.exec(site) ?? [];
    if (!port) throw new Error('not understood: ' + site);
    await serve({ host, port: Number(port), name, root, files: files ? files.split(',') : [], record: Boolean(record), log: print });
    console.log(`${name}: http://${host}:${port}/${files ? ' with ' + files : ''}${record ? ', recorded' : ''}`);
  }
  console.log('pid ' + process.pid);
}
