#!/bin/bash
# A heartbeat: a Mac that stops saying the time is frozen, not busy. With what it is busy with, and what the phone shows.
ID=$(sed -n 's/.*"id": *"\([0-9A-F-]*\)".*/\1/p' phone.json | head -1)
for i in $(seq 1 90); do echo "$(date -u +%H:%M:%S) alive$(uptime | sed 's/.*load averages*:/ load/') waiting for the disk $(ps -Ao state | grep -c U)"; [ $((i % 6)) = 1 ] && ps -Ao pcpu,etime,comm -r | sed -n 2,6p | cut -c1-110; [ $((i % 6)) = 1 ] && xcrun simctl io "$ID" screenshot --type=png results/side-beat.png > /dev/null 2>&1; sleep 30; done
