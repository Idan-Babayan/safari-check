// Several Macs share the work. The second pair does the jobs numbered from 40 alone (sideways, the films, the taps), and the iPhone that stands in for one that froze does what that one had left.
const job = process.argv[1].split(/[\\/]/).pop(), skip = { 52985402639: !/^4/.test(job), 52986244076: /^[04]/.test(job) }[process.env.GITHUB_RUN_ID];
if (skip) { console.log('left to another phone'); process.exit(); }
