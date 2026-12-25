#!/usr/bin/env bash
# Test veritabanını kurar, yetki testlerini ve 0034 geri alma denemesini çalıştırır.
set -euo pipefail
cd "$(dirname "$0")/../.."
Q="psql -X -q -v ON_ERROR_STOP=1"
tests/db/kur.sh akm_yetki "${1:-9999}"
$Q -d akm_yetki -f tests/db/10_ornek.sql >/dev/null
$Q -d akm_yetki -f tests/db/20_yetki.sql | grep -v '^$'
if [ "${1:-9999}" = 9999 ]; then
  # Geri al, yeniden uygula: ikisi de hatasız olmalı
  $Q -d akm_yetki -f supabase/geri/0034_geri.sql -f supabase/migrations/0034_guvenlik_ve_tek_kayit.sql -f supabase/migrations/0034_guvenlik_ve_tek_kayit.sql 2>/dev/null
  echo "✓ 0034 geri alındı ve yeniden uygulandı"
fi
