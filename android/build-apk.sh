#!/usr/bin/env bash
# Builds the debug APK with the Android SDK tools only (aapt2 + javac + d8 + apksigner).
# Use this when Gradle cannot download its plugins (slow or unstable network).
# Run it inside the Ubuntu container:  adev bash android/build-apk.sh
set -euo pipefail

SDK=${ANDROID_HOME:-/root/android-sdk}
BT="$SDK/build-tools/36.0.0"
PLATFORM="$SDK/platforms/android-37/android.jar"
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

DIST="$ROOT/../dist"
WWW=app/src/main/assets/www
OUT=app/build/outputs/apk/debug
APP_ID=com.gabrielrodriguezgonzalez.sp32studio

[ -f "$BT/aapt2" ] || { echo "aapt2 not found in $BT" >&2; exit 1; }
[ -f "$PLATFORM" ] || { echo "android.jar not found at $PLATFORM" >&2; exit 1; }
[ -f "$DIST/index.html" ] || { echo "Build the PWA first: pnpm exec vite build" >&2; exit 1; }

echo "==> Copying PWA into the APK assets (without source maps)"
rm -rf "$WWW"
mkdir -p "$WWW"
if command -v rsync >/dev/null 2>&1; then
  rsync -a --exclude='*.map' "$DIST"/ "$WWW"/
else
  cp -a "$DIST"/. "$WWW"/
  find "$WWW" -name '*.map' -delete
fi

echo "==> Compiling resources"
rm -rf build
mkdir -p build/gen build/classes build/dex "$OUT"
"$BT/aapt2" compile --dir app/src/main/res -o build/res.zip
"$BT/aapt2" link \
  -o build/base.apk \
  -I "$PLATFORM" \
  --manifest app/src/main/AndroidManifest.xml \
  -R build/res.zip \
  -A app/src/main/assets \
  --java build/gen \
  --auto-add-overlay \
  --min-sdk-version 24 \
  --target-sdk-version 37 \
  --version-code 3 \
  --version-name 1.0.2

echo "==> Compiling Java"
javac -source 17 -target 17 -Xlint:-options \
  -cp "$PLATFORM" \
  -d build/classes \
  $(find app/src/main/java build/gen -name '*.java')

echo "==> Dexing"
"$BT/d8" --lib "$PLATFORM" --min-api 24 --output build/dex \
  $(find build/classes -name '*.class')
(cd build/dex && zip -q -j ../base.apk classes.dex)

echo "==> Aligning and signing"
# The SDK's zipalign is an x86-64 binary and this phone is arm64, so it may not run here.
# aapt2 already aligns resources.arsc and we ship no .so files; the APK installs without it.
UNALIGNED=build/base.apk
if "$BT/zipalign" -f -p 4 build/base.apk build/aligned.apk 2>/dev/null; then
  UNALIGNED=build/aligned.apk
else
  echo "    zipalign not runnable on this CPU, signing the aapt2 output directly"
fi

KEY="$ROOT/debug.keystore"
if [ ! -f "$KEY" ]; then
  keytool -genkeypair -keystore "$KEY" -storepass android -keypass android \
    -alias androiddebugkey -dname "CN=Android Debug,O=Android,C=US" \
    -keyalg RSA -keysize 2048 -validity 10000 >/dev/null 2>&1
fi

"$BT/apksigner" sign \
  --ks "$KEY" --ks-pass pass:android --key-pass pass:android \
  --ks-key-alias androiddebugkey \
  --out "$OUT/app-debug.apk" "$UNALIGNED"
"$BT/apksigner" verify --print-certs "$OUT/app-debug.apk" | head -3

echo "==> APK: $ROOT/$OUT/app-debug.apk"
ls -lh "$OUT/app-debug.apk"
echo "Application id: $APP_ID"
