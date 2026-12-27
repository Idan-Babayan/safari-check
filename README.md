# safari-check

Temporary. Drives Safari on iPhone simulators and Chrome on an Android phone, on GitHub's machines and with real touches, to see how the phone menu and the image zoom of idanlab.dev behave there.

- `check.yml` runs the whole check once on fresh machines: `phones` says which, `parts` which of `menu`, `picture` (the live sites), `fixed` (dev with the two prototypes in `rig/proto-a.js` and `rig/proto-b.js`) and `busy`. The summary is in the job's log, on the lines that start with `#####`.
- `live.yml` keeps booted phones and runs what is pushed to `jobs/`, once each. The results come back on the `out-*` branches.
