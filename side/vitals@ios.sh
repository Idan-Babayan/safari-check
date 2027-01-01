#!/bin/bash
# What a Mac has left, every 15 seconds: memory, swap, disk, processes, and who holds the most memory. The last lines before a silence say what ran out.
while true; do echo "$(date -u +%H:%M:%S) load $(sysctl -n vm.loadavg | tr -d '{}') free $(memory_pressure -Q 2>/dev/null | awk '/percentage/ { print $NF }') swap $(sysctl -n vm.swapusage | awk '{ print $6 }') disk $(df -h / | awk 'NR == 2 { print $4 }') procs $(ps -A | wc -l | tr -d ' ') | $(ps -Ao rss,comm -m | awk 'NR > 1 && NR < 7 { n = split($2, p, "/"); printf "%s %dM; ", p[n], $1 / 1024 }')"; sleep 15; done
