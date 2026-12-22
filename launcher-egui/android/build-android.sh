#!/usr/bin/env bash
# Build the Mason Launcher (egui) APK. Needs: Android SDK + NDK,
# rustup target aarch64-linux-android, cargo-apk (or xbuild).
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_HOME:?set ANDROID_HOME}"
: "${ANDROID_NDK_HOME:?set ANDROID_NDK_HOME}"
rustup target add aarch64-linux-android
if command -v cargo-apk >/dev/null; then
  cargo apk build --release --lib
else
  echo "cargo-apk not found: cargo install cargo-apk" >&2; exit 1
fi
