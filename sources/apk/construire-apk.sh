#!/bin/bash
# Fabrique Jojo_Combat.apk à partir du jeu web. Outils : aapt, dalvik-exchange, zipalign, apksigner, libandroid-23-java, un JDK.
set -e
: "${MDP:?mot de passe de la clé de signature attendu dans MDP}"
cd "$(dirname "$0")";JEU="${1:-../../jeu}";JAR=/usr/lib/android-sdk/platforms/android-23/android.jar;CLE="${CLE:-$HOME/cle-jojo-combat.jks}";SO="${SO:-/tmp/apk}"
rm -rf "$SO";mkdir -p "$SO/classes" "$SO/assets"
cp -r "$JEU" "$SO/assets/jeu"
javac -nowarn -source 8 -target 8 -bootclasspath $JAR -d "$SO/classes" java/fr/jojo/combat/*.java 2>&1 | grep -v "warning\|JAVA_TOOL" || true
(cd "$SO/classes"&&dalvik-exchange --dex --min-sdk-version=24 --output="$SO/classes.dex" .)
aapt package -f -0 "" -M AndroidManifest.xml -S res -A "$SO/assets" -I $JAR -F "$SO/brut.apk"
(cd "$SO"&&aapt add brut.apk classes.dex>/dev/null);zipalign -f 4 "$SO/brut.apk" "$SO/aligne.apk"
[ -f "$CLE" ]||keytool -genkeypair -keystore "$CLE" -storepass "$MDP" -keypass "$MDP" -alias jojo -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Jojo Combat"
apksigner sign --ks "$CLE" --ks-pass "pass:$MDP" --out "$SO/Jojo_Combat.apk" "$SO/aligne.apk"
apksigner verify --print-certs --min-sdk-version 24 "$SO/Jojo_Combat.apk"|head -2;ls -la "$SO/Jojo_Combat.apk"
