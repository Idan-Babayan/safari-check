#!/bin/bash
# The Mac's own search indexes every file of the simulator as it is written, and the phone waits behind it for the disk.
sudo mdutil -a -i off 2>&1 | tail -4
for i in 1 2 3 4; do sleep 20; date -u +%H:%M:%S; uptime; echo "waiting for the disk: $(ps -Ao state | grep -c U)"; done
