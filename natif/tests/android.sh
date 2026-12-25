#!/bin/bash
# Essai sur un téléphone Android simulé : ouverture, enregistrement d'un fichier, bouton Retour.
mkdir -p sortie; P=fr.emmanuelpradie.economat
adb install -r natif/android/sortie/essai.apk; adb shell am start -W -n $P/.Appli; sleep 25
PID=$(adb shell pidof $P | tr -d '\r'); adb forward tcp:9333 localabstract:webview_devtools_remote_$PID
node natif/tests/cdp.mjs 9333 sortie/android.txt; adb exec-out screencap -p > sortie/android.png
adb shell ls -l /sdcard/Download >> sortie/android.txt
# hors connexion : l'appli déjà ouverte une fois doit se rouvrir
adb shell svc wifi disable; adb shell svc data disable; adb shell am force-stop $P; sleep 3; adb shell am start -W -n $P/.Appli; sleep 15; adb exec-out screencap -p > sortie/android-hors-ligne.png
adb shell svc wifi enable; adb shell svc data enable
adb shell input keyevent 4; sleep 2; echo "après Retour : $(adb shell dumpsys activity activities | grep -m1 topResumed)" >> sortie/android.txt
# l'APK signé du site
adb uninstall $P; if [ -f telecharger/Economat-Pro-Android.apk ]; then adb install telecharger/Economat-Pro-Android.apk; adb shell am start -W -n $P/.Appli; sleep 25; adb exec-out screencap -p > sortie/android-signe.png; fi
adb shell input keyevent 3; sleep 1; adb shell input swipe 500 1800 500 400; sleep 3; adb exec-out screencap -p > sortie/android-icone.png
adb logcat -d | grep -iE "AndroidRuntime|Economat" | tail -20 >> sortie/android.txt; cat sortie/android.txt; exit 0
