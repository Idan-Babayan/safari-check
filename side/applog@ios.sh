#!/bin/bash
# What Appium says about booting the phone, as it says it.
tail -n +1 -F appium-log.txt 2>/dev/null | grep --line-buffered -iE "UI client|booted while|restart it|booted in|headless|WebDriverAgent (started|is)|Session created|xctest"
