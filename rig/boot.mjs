// Makes and boots an iPhone of the iOS version in IOS (26.5, 27.2): an iPhone 17 Pro, or an iPhone 17 where the runtime has no Pro.
// Both screens are 402x874. Its id goes to phone.json, with how long the boot took.
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';

const t0 = Date.now(), want = process.env.IOS, say = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${s} (load ${loadavg()[0].toFixed(0)})`);
const sim = (...a) => execFileSync('xcrun', ['simctl', ...a], { encoding: 'utf8', timeout: 1500000, maxBuffer: 1e8 });
const all = JSON.parse(sim('list', 'runtimes', '-j')).runtimes.filter((r) => r.isAvailable && r.name.startsWith('iOS'));
say('runtimes: ' + all.map((r) => `${r.name} ${r.version} (${r.buildversion}, ${(r.supportedDeviceTypes ?? []).filter((t) => /^iPhone/.test(t.name)).length} iPhones)`).join(', '));
const kinds = (r) => (r.supportedDeviceTypes ?? []).filter((t) => t.name === 'iPhone 17 Pro' || t.name === 'iPhone 17').sort((a, b) => b.name.length - a.name.length);
const rt = all.filter((r) => r.version.startsWith(want) && kinds(r).length)[0];
if (!rt) throw new Error('no runtime for ' + want);
let id, kind;
for (kind of kinds(rt)) { try { id = sim('create', 'check', kind.identifier, rt.identifier).trim(); break; } catch (e) { say(`${kind.name} cannot be made: ${String(e.stderr ?? e.message).slice(0, 200)}`); } }
say(`${kind.name} on ${rt.name} ${rt.version}: ${id}`);
for (const [k, v] of [['ShowSingleTouches', 'true'], ['ShowPinches', 'true']]) spawnSync('defaults', ['write', 'com.apple.iphonesimulator', k, '-bool', v]);
sim('bootstatus', id, '-b');
say('booted');
writeFileSync('phone.json', JSON.stringify({ id, kind: kind.name, ios: rt.version, build: rt.buildversion, bootSeconds: Math.round((Date.now() - t0) / 1000) }));
