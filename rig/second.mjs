// Several Macs share the work. On iOS 26 one phone does what needs only the layout a new phone has (19 to 43), and the other changes the layout (from 50 on).
const job = process.argv[1].split(/[\\/]/).pop(), skip = { 52991086572: /^(0|22|26b|5)/.test(job), 52991096842: !/^5/.test(job) }[process.env.GITHUB_RUN_ID];
if (skip) { console.log('left to another phone'); process.exit(); }
