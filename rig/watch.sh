#!/bin/bash
# What a Mac is busy with, once a minute for forty minutes: its load, and the processes that take the most of it.
mkdir -p results
for i in $(seq 1 40); do { echo "== $(date -u +%H:%M:%S) load $(sysctl -n vm.loadavg)"; ps -Ao pcpu,comm -r | awk 'NR > 1 { n = split($2, p, "/"); c[p[n]] += $1 } END { for (k in c) if (c[k] > 3) printf "%6.1f %s\n", c[k], k }' | sort -rn | head -9; vm_stat | awk '/free|compressor|Swapouts/ { gsub("\\.", ""); printf "%s %s; ", $0, "" } END { print "" }' | tr -s ' '; } >> results/watch.txt 2>&1; sleep 60; done
