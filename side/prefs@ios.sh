#!/bin/bash
# Is this Mac alive, what is on the phone's screen, and where does Safari keep its tab layout.
ID=$(sed -n 's/.*"id": *"\([0-9A-F-]*\)".*/\1/p' phone.json | head -1); date -u "+%H:%M:%S alive, phone $ID"; uptime
xcrun simctl io "$ID" screenshot results/side-screen.png 2>&1 | tail -1
D=$(xcrun simctl get_app_container "$ID" com.apple.mobilesafari data); echo "Safari's folder: ${D##*/Devices/}"
for i in 1 2 3 4 5 6; do date -u +%H:%M:%S; for f in "$D/Library/Preferences/com.apple.mobilesafari.plist" "$D/../../../../Library/Preferences/com.apple.mobilesafari.plist"; do [ -f "$f" ] && { echo "$(basename "$(dirname "$(dirname "$(dirname "$f")")")")"; plutil -p "$f" | grep -iE "tab|bar|layout|unified|compact|bottom|top"; }; done; sleep 50; done
