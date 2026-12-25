#!/usr/bin/env bash
# Yayın ve geri dönüş denemesi: geçici bir depo üzerinde, küçük sahte derlemelerle. Gerçek siteye dokunmaz.
set -euo pipefail
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; export DEPO="$T/depo.git"
read -r CANLI TEST < <(sed -nE "s#.*SUPABASE_URL = .*'https://([a-z]+)\.supabase\.co' : 'https://([a-z]+)\..*#\1 \2#p" src/lib/ortam.ts)
sahte() { mkdir -p "$T/$1"; echo "<script src=\"/x${4:-}/_expo/a.js\"></script> $3" > "$T/$1/index.html"; echo "https://$([ "$2" = production ] && echo "$CANLI" || echo "$TEST").supabase.co" > "$T/$1/a.js"; echo "{\"ortam\":\"$2\"}" > "$T/$1/surum.json"; }
sahte c1 production bir; sahte c2 production iki; sahte t1 staging deneme /staging
git init -q --bare -b gh-pages "$DEPO"; git clone -q "$DEPO" "$T/ilk" 2>/dev/null; cd "$T/ilk"; git checkout -q -b gh-pages; echo eski > index.html; git -c user.name=t -c user.email=t@t add -A; git -c user.name=t -c user.email=t@t commit -qm "Yayın: aaaaaaa"; git push -q origin gh-pages; cd - >/dev/null
oku() { git --git-dir="$DEPO" show "gh-pages:$1"; }
bekle() { if oku "$1" | grep -q "$2"; then echo "✓ $3"; else echo "✗ $3"; exit 1; fi; }
tools/yayinla.sh staging "$T/t1" t111111 >/dev/null; bekle index.html eski "test yayını canlıyı değiştirmez"; bekle staging/index.html deneme "test sürümü staging/ altında"
tools/yayinla.sh production "$T/c1" b111111 >/dev/null; bekle index.html bir "canlı yayın"; bekle staging/index.html deneme "canlı yayın test sürümünü silmez"
tools/yayinla.sh production "$T/c2" c222222 >/dev/null; bekle index.html iki "ikinci canlı yayın"
if tools/yayinla.sh production "$T/t1" x >/dev/null 2>&1; then echo "✗ test derlemesi canlıya çıktı"; exit 1; fi; echo "✓ test derlemesi canlıya çıkamaz"
if tools/yayinla.sh staging "$T/c1" x >/dev/null 2>&1; then echo "✗ canlı derlemesi teste çıktı"; exit 1; fi; echo "✓ canlı derlemesi teste çıkamaz"
tools/yayinla.sh geri >/dev/null; bekle index.html bir "geri dönüş: bir önceki sürüm"; bekle staging/index.html deneme "geri dönüş test sürümüne dokunmaz"
if tools/yayinla.sh geri >/dev/null 2>&1; then echo "✗ ikinci geri dönüş hatalı sürüme döndü"; exit 1; fi; echo "✓ ikinci geri dönüş sürüm yazılmadan çalışmaz"
tools/yayinla.sh geri aaaaaaa >/dev/null; bekle index.html eski "geri dönüş: seçilen sürüm"
