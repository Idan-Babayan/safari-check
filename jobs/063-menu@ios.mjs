// Test 1 on dev, filmed: upright with the bar large and small, sideways both ways round, and the turns.
const { menu } = await import('../rig/test-menu.mjs'), P = await import('../rig/ios.mjs');
await P.start(); console.log(P.name);
await menu(P, process.env.OUT, 'https://dev.idanlab.pages.dev/overthewire/bandit/12-13/', { film: true, github: false });
process.exit();
