#!/usr/bin/env bash
# Web derlemesi: tools/derle.sh <production|staging> <klasör> [alt klasör]
# Sonunda derlemenin doğru veritabanına bağlandığını denetler; yanlışsa durur.
set -euo pipefail
cd "$(dirname "$0")/.."
export EXPO_PUBLIC_ORTAM="$1" EXPO_BASE_URL="${3:-}" EXPO_PUBLIC_BUILD="${EXPO_PUBLIC_BUILD:-yerel}" CI=1
rm -rf "$2"
npx expo export --platform web --output-dir "$2" ${TEMIZ:+--clear}
cp "$2/index.html" "$2/404.html"; touch "$2/.nojekyll"
python3 tools/add-pwa.py "$2" "$EXPO_BASE_URL"
node tools/ortam-denetle.mjs "$2" "$1"
