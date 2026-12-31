// Several Macs share the work. The iPhone that stands in for one that froze does what that one had left, and leaves out what needs one phone alone. The jobs from 50 on open Settings, where two Macs with iOS 26 froze, and have a phone of their own.
const job = process.argv[1].split(/[\\/]/).pop(), skip = { 52986244076: /^(0|22|5)/.test(job), 52988574338: !/^5/.test(job) }[process.env.GITHUB_RUN_ID];
if (skip) { console.log('left to another phone'); process.exit(); }
