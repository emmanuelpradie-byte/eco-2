#!/bin/bash
# Essai sur un téléphone Android simulé : ouverture, enregistrement d'un fichier, bouton Retour.
mkdir -p sortie; P=fr.emmanuelpradie.economat
for i in $(seq 40); do adb shell ping -c1 -W2 github.com >/dev/null 2>&1 && break; sleep 3; done; sleep 5
adb install -r natif/android/sortie/essai.apk; adb shell am start -W -n $P/.Appli; sleep 25
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node natif/tests/cdp.mjs 9333 sortie/android.txt; adb exec-out screencap -p > sortie/android.png
adb shell ls -l /sdcard/Download >> sortie/android.txt
# hors connexion : l'appli déjà ouverte une fois doit se rouvrir
adb shell svc wifi disable; adb shell svc data disable; adb shell am force-stop $P; sleep 3; adb shell am start -W -n $P/.Appli; sleep 15; adb exec-out screencap -p > sortie/android-hors-ligne.png
adb shell input keyevent 4; sleep 2; echo "après Retour : $(adb shell dumpsys activity activities | grep -m1 topResumed)" >> sortie/android.txt
# première ouverture sans réseau, puis le réseau revient : l'appli doit se recharger seule
adb uninstall $P; adb install natif/android/sortie/essai.apk; adb shell am start -W -n $P/.Appli; sleep 8; adb exec-out screencap -p > sortie/android-panne.png
adb shell svc wifi enable; adb shell svc data enable; sleep 25; adb exec-out screencap -p > sortie/android-retour-reseau.png
# l'APK signé : mise à jour de la 1.0.1 (Économat Pro) vers la nouvelle, sans désinstaller
adb uninstall $P; curl -fsSL -o /tmp/ancienne.apk https://raw.githubusercontent.com/emmanuelpradie-byte/eco-2/86f5a05/telecharger/Economat-Pro-Android.apk
adb install /tmp/ancienne.apk; echo "avant : $(adb shell dumpsys package $P | grep -m1 versionName | tr -d ' \r')" >> sortie/android.txt
adb shell am start -W -n $P/.Appli; sleep 25; adb shell am force-stop $P
echo "mise à jour : $(adb install -r telecharger/ecoBymie-Android.apk 2>&1 | tail -1)" >> sortie/android.txt
echo "après : $(adb shell dumpsys package $P | grep -m1 versionName | tr -d ' \r') $(adb shell dumpsys package $P | grep -E 'firstInstallTime|lastUpdateTime' | tr -d '\r' | xargs)" >> sortie/android.txt
adb shell am start -W -n $P/.Appli; sleep 25; adb exec-out screencap -p > sortie/android-signe.png
adb shell input keyevent 3; sleep 1; adb shell input swipe 500 1800 500 400; sleep 3; adb exec-out screencap -p > sortie/android-icone.png
adb logcat -d | grep -iE "AndroidRuntime|Economat" | tail -20 >> sortie/android.txt; cat sortie/android.txt; exit 0
