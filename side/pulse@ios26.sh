#!/bin/bash
# The time and the load once a minute, nothing more: a Mac that stops saying them is frozen, not busy.
while true; do echo "$(date -u +%H:%M:%S) alive$(uptime | sed 's/.*load averages*:/ load/')"; sleep 60; done
