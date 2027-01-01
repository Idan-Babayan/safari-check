// Several Macs share the work. A run says which jobs are its own (ONLY, a pattern), one that was started without it is told apart by its number. A phone that leaves a job says so and goes on.
const job = process.argv[1].split(/[\\/]/).pop(), only = process.env.ONLY, skip = only ? !new RegExp(only).test(job) : { 52995699789: /^5/.test(job) }[process.env.GITHUB_RUN_ID];
if (skip) { console.log('left to another phone'); process.exit(); }
