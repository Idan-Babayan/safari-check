#!/bin/bash
# Makes and boots a 1080x2400 Android phone with Google Play's Chrome on a Linux runner. IMAGE names the system image, or the newest stable one is taken.
set -u
S=$ANDROID_HOME; M=$S/cmdline-tools/latest/bin; t0=$SECONDS
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules > /dev/null
sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
"$M/sdkmanager" --list 2> /dev/null | grep -oE 'system-images;android-[0-9.]+;google_apis_playstore[a-z0-9_]*;x86_64' | sort -uV | tail -12
IMAGE=${IMAGE:-$("$M/sdkmanager" --list 2> /dev/null | grep -oE 'system-images;android-[0-9.]+;google_apis_playstore;x86_64' | sort -uV | tail -1)}
echo "image: $IMAGE"
yes 2> /dev/null | "$M/sdkmanager" --install emulator platform-tools "$IMAGE" > sdk.txt 2>&1 || { tail -20 sdk.txt; exit 1; }
echo "installed after $((SECONDS - t0))s"
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p "$ANDROID_AVD_HOME"
echo no | "$M/avdmanager" create avd -n check -k "$IMAGE" -d medium_phone --force || echo no | "$M/avdmanager" create avd -n check -k "$IMAGE" -d pixel_7 --force || exit 1
printf '%s\n' hw.ramSize=6144 hw.cpu.ncore=4 hw.keyboard=yes disk.dataPartition.size=8G hw.gpu.enabled=yes >> "$ANDROID_AVD_HOME/check.avd/config.ini"
grep -E 'hw.lcd|image.sysdir|hw.device.name' "$ANDROID_AVD_HOME/check.avd/config.ini"
A=$S/platform-tools/adb
# Two tries: now and then an emulator never answers, and a wait without a limit would hold the machine for good.
for try in 1 2; do
  nohup "$S/emulator/emulator" -avd check -no-window -gpu swiftshader_indirect -no-boot-anim -no-audio -no-snapshot -port 5554 > emulator.txt 2>&1 &
  timeout 180 $A wait-for-device; up=0
  for i in $(seq 1 120); do [ "$(timeout 10 $A shell getprop sys.boot_completed 2> /dev/null | tr -d '\r')" = 1 ] && { up=1; break; }; sleep 2; done
  [ $up = 1 ] && break; echo "try $try: no boot after $((SECONDS - t0))s"; tail -15 emulator.txt; pkill -9 -f qemu-system; $A kill-server; sleep 5
done
[ $up = 1 ] || exit 1
echo "booted after $((SECONDS - t0))s"
# Minutes after a first boot the Play Store updates Google Play services, and Android stops Chrome with it. So no store on this phone.
$A shell pm disable-user --user 0 com.android.vending
$A shell settings put system accelerometer_rotation 0
$A shell settings put system user_rotation 0
$A shell settings put global stay_on_while_plugged_in 7
$A shell settings put secure immersive_mode_confirmations confirmed
$A shell settings put system show_touches 1
$A shell settings put secure show_ime_with_hard_keyboard 1
$A shell svc power stayon true
$A shell pm grant com.android.chrome android.permission.POST_NOTIFICATIONS
$A shell am set-debug-app --persistent com.android.chrome
# No --disable-fre: a Chrome that skipped its first run leaves the rows out of a picture's menu, and shows none. android.mjs answers its question instead.
$A shell 'echo "chrome --no-default-browser-check --disable-features=NotificationPermissionVariant" > /data/local/tmp/chrome-command-line'
$A shell dumpsys package com.android.chrome | grep -m1 versionName
$A shell getprop ro.build.version.release
$A shell wm size; $A shell wm density
printf '{"kind":"%s","android":"%s","chrome":"%s","bootSeconds":%s}\n' "medium phone" "$($A shell getprop ro.build.version.release | tr -d '\r')" "$($A shell dumpsys package com.android.chrome | grep -m1 versionName | sed 's/.*=//' | tr -d '\r')" "$((SECONDS - t0))" > phone.json
cat phone.json
