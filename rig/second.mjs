// Several Macs share the work. The iPhone that stands in for one that froze does what that one had left, and leaves out what only needs one phone, or needs Settings early on.
const job = process.argv[1].split(/[\\/]/).pop(), skip = { 52985402639: !/^4/.test(job), 52986244076: /^(0|22)/.test(job) }[process.env.GITHUB_RUN_ID];
if (skip) { console.log('left to another phone'); process.exit(); }
