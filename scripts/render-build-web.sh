#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
flutter_version=3.44.0
flutter_sdk_dir="${FLUTTER_SDK_DIR:-/tmp/albaik-flutter-${flutter_version}}"
if ! command -v flutter >/dev/null 2>&1; then
  if [ ! -x "$flutter_sdk_dir/bin/flutter" ]; then
    git clone --depth 1 --branch "$flutter_version" https://github.com/flutter/flutter.git "$flutter_sdk_dir"
  fi
  export PATH="$flutter_sdk_dir/bin:$PATH"
fi
: "${API_BASE_URL:?Set API_BASE_URL to the separate AL BAIK backend URL}"
flutter config --enable-web --no-analytics
flutter pub get --enforce-lockfile
flutter build web --release --no-pub --no-web-resources-cdn \
  --dart-define="API_BASE_URL=${API_BASE_URL}"
test -s build/web/main.dart.js
