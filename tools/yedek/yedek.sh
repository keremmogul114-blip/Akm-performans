#!/usr/bin/env bash
# Tam yedek alır: veritabanı + hesaplar (şifre özetleriyle) + yüklenen dosyalar. Yalnız okur, canlıda hiçbir şeyi değiştirmez.
# Sonra yedeği boş bir yerel veritabanına geri yükleyip sayıları karşılaştırır; tutmazsa dosya üretmez. Çıktı açık anahtarla şifrelenir.
# Gerekli: DB_URL (yedeklenecek), PGHOST/PGPORT/PGUSER (yerel deneme sunucusu)
# Dosyalar için: SUPABASE_URL + SUPABASE_GIZLI. Kullanım: yedek.sh <çıktı klasörü>
set -euo pipefail
umask 077
HERE="$(cd "$(dirname "$0")" && pwd)"; CIKTI="$(mkdir -p "$1" && cd "$1" && pwd)"
[ -n "${DB_URL:-}" ] || { echo "DB_URL yok"; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/y"
SAY="select string_agg(format('%s=%s', c.relname, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I', c.relname), false, true, '')))[1]), E'\n' order by c.relname) from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='r'"
HESAP="select 'auth.users='||count(*) from auth.users"
say() { psql -X -q -At -v ON_ERROR_STOP=1 "$@" -c "$SAY" -c "$HESAP"; }
say -d "$DB_URL" > "$T/once"
# Tek komut = tek an: bütün tablolar aynı ana aittir
pg_dump -d "$DB_URL" -Fc --data-only --no-owner -t 'public.*' -t auth.users -t auth.identities -f "$T/y/veri.dump"
pg_dump -d "$DB_URL" --schema-only --no-owner -n public -f "$T/y/sema.sql"
psql -X -q -At -v ON_ERROR_STOP=1 -d "$DB_URL" -c "select coalesce(json_agg(json_build_object('kova',bucket_id,'ad',name,'tur',metadata->>'mimetype','boyut',metadata->>'size')),'[]') from storage.objects" > "$T/y/dosyalar.json"
psql -X -q -At -v ON_ERROR_STOP=1 -d "$DB_URL" -c "select coalesce(json_agg(json_build_object('ad',jobname,'saat',schedule,'komut',command)),'[]') from cron.job" > "$T/y/zamanli.json"
say -d "$DB_URL" > "$T/sonra"
if [ -n "${SUPABASE_GIZLI:-}" ]; then node "$HERE/dosya.mjs" indir "$T/y/dosyalar.json" "$T/y/dosyalar"
else echo "UYARI: SUPABASE_GIZLI yok, yüklenen dosyalar (profil fotoğrafları) bu yedekte YOK"; fi
date -u +%FT%TZ > "$T/y/tarih"; cp "$T/sonra" "$T/y/sayilar"
# Geri yükleme denemesi
"$HERE/geri-yukle.sh" --yerel akm_yedek_deneme "$T/y"
say -d akm_yedek_deneme > "$T/geri"
# Tablolar ada göre karşılaştırılır. Kodda olup henüz canlıda olmayan yeni tablo yalnız boşsa kabul edilir
awk -F= 'FNR==1{d++} d==1{o[$1]=$2} d==2{s[$1]=$2} d==3{g[$1]=$2}
  END{for(t in s) if(!(t in g)||!(t in o)||!((g[t]>=o[t]&&g[t]<=s[t])||(g[t]<=o[t]&&g[t]>=s[t]))){print "TUTMADI: " t " önce=" o[t] " sonra=" s[t] " geri=" g[t]; h=1}
    for(t in g) if(!(t in s)&&g[t]!=0){print "TUTMADI: " t " canlıda yok, geri=" g[t]; h=1} exit h}' "$T/once" "$T/sonra" "$T/geri" || { echo "Yedek doğrulanamadı"; exit 1; }
psql -X -q -d postgres -c "drop database akm_yedek_deneme"
# Şifrele: yalnız özel anahtarın sahibi açabilir
G="$T/gpg"; mkdir "$G"; gpg -q --homedir "$G" --batch --import "${ANAHTAR:-$HERE/anahtar.pub.asc}"
AD="akm-yedek-$(date -u +%F).tar.gz.pgp"
KIM=$(gpg --homedir "$G" --batch --with-colons -k | awk -F: '/^fpr/{print $10; exit}')
tar -C "$T/y" -cz . | gpg -q --homedir "$G" --batch --yes --trust-model always -r "$KIM" -e -o "$CIKTI/$AD"
gpgconf --homedir "$G" --kill all 2>/dev/null || true
awk -F= '{s+=$2} END{print NR " tablo, " s " satır"}' "$T/sonra" > "$CIKTI/ozet.txt"
echo "dosya: $(find "$T/y/dosyalar" -type f 2>/dev/null | wc -l) / $(node -p "JSON.parse(require('fs').readFileSync('$T/y/dosyalar.json')).length")" >> "$CIKTI/ozet.txt"
echo "geri yükleme denemesi: tuttu" >> "$CIKTI/ozet.txt"
echo "✓ $AD ($(stat -c %s "$CIKTI/$AD") bayt)"; cat "$CIKTI/ozet.txt"
