#!/bin/bash
# Fabrique « Économat Pro.app » (Intel + Apple) et le .dmg. À lancer sur un Mac.
set -e
cd "$(dirname "$0")"; rm -rf sortie; A="sortie/dmg/Économat Pro.app"; mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources"
for c in arm64 x86_64; do swiftc -O -target $c-apple-macos12.0 main.swift -o sortie/eco-$c; done
lipo -create sortie/eco-arm64 sortie/eco-x86_64 -output "$A/Contents/MacOS/economat"
I=sortie/icone.iconset; mkdir $I
for s in 16 32 128 256 512; do sips -z $s $s icone.png --out $I/icon_${s}x${s}.png >/dev/null; d=$((s*2)); sips -z $d $d icone.png --out $I/icon_${s}x${s}@2x.png >/dev/null; done
iconutil -c icns $I -o "$A/Contents/Resources/icone.icns"
cp Info.plist "$A/Contents/Info.plist"
codesign --force --deep -s - "$A"
ln -s /Applications sortie/dmg/Applications
hdiutil create -volname "Économat Pro" -srcfolder sortie/dmg -ov -format UDZO sortie/Economat-Pro-Mac.dmg
