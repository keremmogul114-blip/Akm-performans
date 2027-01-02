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
  once=$($Q -At -d akm_yetki -c "select count(*)||'/'||sum(load_au) from training_loads")
  $Q -d akm_yetki -f supabase/geri/0039_geri.sql -f supabase/geri/0038_geri.sql -f supabase/migrations/0038_birlesik_yuk.sql -f supabase/migrations/0038_birlesik_yuk.sql -f supabase/migrations/0039_bildirim_ve_bitmeyen_salon.sql -f supabase/migrations/0039_bildirim_ve_bitmeyen_salon.sql 2>/dev/null
  sonra=$($Q -At -d akm_yetki -c "select count(*)||'/'||sum(load_au) from training_loads"); [ "$once" = "$sonra" ] || { echo "✗ 0038 geri alınıp uygulanınca yük değişti: $once → $sonra"; exit 1; }
  echo "✓ 0038 ve 0039 geri alındı ve yeniden uygulandı, yükler aynı ($once)"
fi
