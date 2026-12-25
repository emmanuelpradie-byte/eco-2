#!/bin/bash
# Fabrique l'APK. SDK Android (platforms;android-34, build-tools;34.0.0) dans $ANDROID_HOME.
#   construire.sh essai              → sortie/essai.apk (clé jetable, pour les essais)
#   CLE=…p12 MDP=… construire.sh     → sortie/Economat-Pro-Android.apk (clé d'Emmanuel)
set -e
cd "$(dirname "$0")"; BT=$ANDROID_HOME/build-tools/34.0.0; PF=$ANDROID_HOME/platforms/android-34/android.jar
rm -rf sortie/t; mkdir -p sortie/t/gen sortie/t/cls; T=sortie/t
$BT/aapt2 compile --dir res -o $T/res.zip
$BT/aapt2 link -o $T/base.apk -I $PF --manifest AndroidManifest.xml --java $T/gen $([ "$1" = essai ] && echo --debug-mode) $T/res.zip
javac -parameters -nowarn -source 11 -target 11 -encoding utf-8 -classpath $PF -d $T/cls $(find src $T/gen -name '*.java') 2>&1 | grep -v "warning\|Picked up\|^Note" || true
$BT/d8 --release --min-api 24 --lib $PF --output $T $(find $T/cls -name '*.class')
(cd $T && zip -q base.apk classes.dex); $BT/zipalign -f 4 $T/base.apk $T/al.apk
if [ "$1" = essai ]; then N=essai.apk; CLE=$T/essai.p12; MDP=essai-essai; keytool -genkeypair -keystore $CLE -storetype PKCS12 -storepass $MDP -alias eco -keyalg RSA -keysize 2048 -validity 30 -dname CN=essai 2>/dev/null; else N=Economat-Pro-Android.apk; fi
$BT/apksigner sign --ks "$CLE" --ks-pass "pass:$MDP" --out sortie/$N $T/al.apk
$BT/apksigner verify sortie/$N && ls -l sortie/$N
