// Several Macs share the work, told apart by their runs. A phone that leaves a job says so and goes on.
const job = process.argv[1].split(/[\\/]/).pop(), skip = { 52994035895: !/^5/.test(job), 52993407584: /^(0|22|26)/.test(job), 52994044114: /^(0|22|26|40|41)/.test(job), 52995699789: /^(0|22|26|5)/.test(job), 52995708659: !/^4[23]/.test(job) }[process.env.GITHUB_RUN_ID];
if (skip) { console.log('left to another phone'); process.exit(); }
