#!/bin/bash
# Opens the window of the phone that has just been booted, as Appium would. Without it Appium finds the phone "booted while its UI is not visible", shuts it down and boots it a second time, and
# GitHub's Macs hang under that. The app is the Simulator with Xcode 26 and Device Hub with Xcode 27, found by its bundle id where Appium looks for it.
id=$(node -p "JSON.parse(require('fs').readFileSync('phone.json', 'utf8')).id"); root=$(xcode-select -p); major=$(xcodebuild -version | awk 'NR == 1 { print int($2) }')
if [ "$major" -ge 27 ]; then dir=$(cd "$root/../Applications" && pwd); want=com.apple.dt.Devices; else dir=$root/Applications; want=com.apple.iphonesimulator; fi
app=; for a in "$dir"/*.app; do [ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$a/Contents/Info.plist" 2>/dev/null)" = "$want" ] && app=$a; done
echo "Xcode $major, $want at ${app:-nowhere in $dir}"; [ -z "$app" ] && { ls "$dir"; exit 0; }
defaults write com.apple.iphonesimulator CurrentDeviceUDID "$id"; defaults write com.apple.iphonesimulator StartLastDeviceOnLaunch -bool false; defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false
open -Fn "$app"; for i in $(seq 1 60); do pid=$(pgrep -f "$app" | head -1); [ -n "$pid" ] && break; sleep 1; done; echo "its window's app is process ${pid:-none} after ${i}s"; sleep 20
for other in $(xcrun simctl list devices booted | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}'); do [ "$other" != "$id" ] && { echo "another phone was booted, $other: shut down"; xcrun simctl shutdown "$other"; }; done
xcrun simctl list devices booted | grep -v '^--'; uptime
