#!/bin/bash
# tools/pull.sh <phone> [run id] : brings what a live phone has sent so far into out/<phone>-<run>, and says what it is doing. Films over 6 MB stay on the server.
cd "$(dirname "$0")/.." || exit 1
git fetch -q --filter=blob:limit=6m origin 2> /dev/null
branch=$(git branch -r --sort=-committerdate | tr -d ' ' | grep "^origin/out-$1-${2:-}" | head -1)
[ -z "$branch" ] && { echo "nothing from $1 yet"; exit 1; }
to="$PWD/out/${branch#origin/out-}"
if [ -e "$to/.git" ]; then git -C "$to" checkout -q --detach "$branch"; else mkdir -p out && git worktree add -q --detach "$to" "$branch"; fi
echo "$to"
tail -6 "$to/live.txt"
