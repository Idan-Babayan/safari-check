#!/bin/bash
# What the Mac under the phone is busy with: its memory, its disk and the programs that take the most of it.
for i in 1 2 3; do
  date -u +%H:%M:%S; uptime; sysctl -n hw.ncpu hw.memsize vm.swapusage; memory_pressure 2>/dev/null | tail -1
  ps -Ao pcpu,pmem,rss,etime,state,comm -r | head -16 | cut -c1-150
  echo "processes: $(ps -A | wc -l), waiting for the disk: $(ps -Ao state | grep -c U)"
  sleep 25
done
