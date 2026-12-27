#!/bin/bash
# tools/summary.sh [run id] : what each phone of a check said, and every failure in its log. The newest check when no run is named. Needs gh, signed in.
R=Idan-Babayan/safari-check
run=${1:-$(gh run list -R $R -w check.yml -L 1 --json databaseId --jq '.[0].databaseId')}
echo "https://github.com/$R/actions/runs/$run"
gh api "repos/$R/actions/runs/$run/jobs" --jq '.jobs[] | select(.name | startswith("phone")) | "\(.id)|\(.name)|\(.status)|\(.conclusion // "-")|\(.started_at)|\(.completed_at // "-")"' | while IFS='|' read -r id name status conclusion from to; do
  echo "== $name: $status $conclusion, $from to $to"
  if [ "$status" = completed ]; then gh api --allow-escape-sequences "repos/$R/actions/jobs/$id/logs" 2> /dev/null < /dev/null | sed 's/^[^ ]* //' | grep -E '^##### |s FAIL |s BROKE |Error: ' | cut -c1-400; fi
done
