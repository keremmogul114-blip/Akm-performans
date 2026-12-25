#!/usr/bin/env bash
# gh-pages dalına yayın. Canlı kök klasörde, test sürümü staging/ altında durur; biri yayınlanırken diğerine dokunulmaz.
#   yayinla.sh staging <derleme klasörü> <sürüm>
#   yayinla.sh production <derleme klasörü> <sürüm>
#   yayinla.sh geri [sürüm]      → canlıyı bir önceki (ya da verilen) sürüme döndürür
# DEPO: git adresi
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; NE="$1"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; P="$T/p"
if [ "$NE" != geri ]; then node "$HERE/ortam-denetle.mjs" "$2" "$NE"; D="$(cd "$2" && pwd)"; fi
git clone -q --branch gh-pages --single-branch "$DEPO" "$P"; cd "$P"
git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
kok_temizle() { find . -mindepth 1 -maxdepth 1 ! -name .git ! -name staging -exec rm -rf {} +; }
agac() { git ls-tree "$1" | { if [ "$2" = staging ]; then grep -P '\tstaging$' || true; else grep -vP '\tstaging$'; fi; } | sha1sum; }
case "$NE" in
  staging) rm -rf staging; mkdir staging; cp -a "$D/." staging/; M="Test: ${3:0:7}"; DOKUNMA=kok;;
  production) kok_temizle; cp -a "$D/." .; M="Yayın: ${3:0:7}"; DOKUNMA=staging;;
  geri)
    git log --format='%H %s' | grep -E '^[0-9a-f]+ (Yayın|Geri dönüş): ' > "$T/l"
    SIMDI=$(head -1 "$T/l" | awk '{print $NF}'); HEDEF="${2:-}"; HEDEF="${HEDEF:0:7}"
    if [ -z "$HEDEF" ]; then
      ! head -1 "$T/l" | grep -q 'Geri dönüş' || { echo "Canlı zaten geri alınmış ($SIMDI). Daha eskiye dönmek için sürümü yaz:"; awk '{print $NF}' "$T/l" | sort -u; exit 1; }
      HEDEF=$(awk -v s="$SIMDI" '$NF!=s{print $NF; exit}' "$T/l")
    fi
    C=$(awk -v h="$HEDEF" '$NF==h{print $1; exit}' "$T/l"); [ -n "$HEDEF" ] && [ -n "$C" ] || { echo "Dönülecek sürüm bulunamadı"; exit 1; }
    kok_temizle; mkdir "$T/e"; git archive "$C" | tar -x -C "$T/e"; rm -rf "$T/e/staging"; cp -a "$T/e/." .
    M="Geri dönüş: $HEDEF"; DOKUNMA=staging;;
  *) echo "Bilinmeyen işlem"; exit 1;;
esac
git add -A; git diff --cached --quiet && { echo "Değişiklik yok"; exit 0; }
ONCE=$(agac HEAD "$DOKUNMA"); git commit -qm "$M"; [ "$ONCE" = "$(agac HEAD "$DOKUNMA")" ] || { echo "DUR: diğer ortamın dosyaları değişti"; exit 1; }
git push -q origin gh-pages; echo "✓ $M"
