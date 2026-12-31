// Asks Appium for Safari with no limit on how long that may take: fetch gives up after five minutes, and a slow Mac needs more. The jobs after it find the session in session.json, as they find
// one that a job before them made. The wishes are those of rig/ios.mjs.
import { request } from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
const t = Date.now(), say = (s) => console.log(`${((Date.now() - t) / 1000).toFixed(0)}s ${s} (load ${loadavg()[0].toFixed(0)})`), info = JSON.parse(readFileSync('phone.json', 'utf8'));
if (existsSync('session.json')) { say('there is one'); process.exit(); }
const post = (path, body) => new Promise((ok, no) => { const b = JSON.stringify(body), r = request({ host: '127.0.0.1', port: 4723, path, method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(b) } }, (a) => { let s = ''; a.on('data', (d) => (s += d)).on('end', () => { try { ok(JSON.parse(s).value); } catch (e) { no(e); } }); }); r.on('error', no); r.end(b); });
const caps = {
  platformName: 'iOS', browserName: 'Safari', 'appium:automationName': 'XCUITest', 'appium:udid': info.id, 'appium:platformVersion': info.ios, 'appium:deviceName': info.kind,
  'appium:usePreinstalledWDA': true, 'appium:prebuiltWDAPath': `${process.cwd()}/wda/WebDriverAgentRunner-Runner.app`, 'appium:noReset': true, 'appium:newCommandTimeout': 0,
  'appium:wdaLaunchTimeout': 900000, 'appium:wdaConnectionTimeout': 900000, 'appium:simulatorStartupTimeout': 900000, 'appium:webviewConnectTimeout': 120000, 'appium:webviewConnectRetries': 30,
  'appium:waitForIdleTimeout': 0, 'appium:reduceMotion': false, 'appium:isHeadless': false, 'appium:simulatorTracePointer': true, 'appium:safariInitialUrl': 'https://dev.idanlab.pages.dev/favicon.svg', 'appium:connectHardwareKeyboard': false,
};
say('asks for Safari'); const v = await post('/session', { capabilities: { alwaysMatch: caps, firstMatch: [{}] } });
if (v?.error) { say(`BROKE no session: ${v.error}: ${String(v.message).slice(0, 400)}`); process.exit(1); }
writeFileSync('session.json', JSON.stringify({ id: v.sessionId })); await post(`/session/${v.sessionId}/appium/settings`, { settings: { animationCoolOffTimeout: 0, waitForIdleTimeout: 0 } }); say('RESULT Safari is there');
