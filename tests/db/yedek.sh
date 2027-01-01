#!/usr/bin/env bash
# Yedek alma ve geri yükleme denemesi (uydurma veriyle): yedekle → şifrele → aç → boş veritabanına yükle → satır satır karşılaştır.
set -euo pipefail
cd "$(dirname "$0")/../.."
Q="psql -X -q -v ON_ERROR_STOP=1"; T=$(mktemp -d); trap 'rm -rf "$T"; [ -z "${SRV:-}" ] || kill $SRV' EXIT
K="${KAYNAK:-akm_kaynak}"
if [ -z "${KAYNAK:-}" ]; then
  tests/db/kur.sh "$K" >/dev/null; $Q -d "$K" -f tests/db/10_ornek.sql >/dev/null
  # Gerçek hesap tablosunda olup test taklidinde olmayan sütun ve tablo
  $Q -d "$K" -c "alter table auth.users add column if not exists last_sign_in_at timestamptz default now()" -c "create table if not exists auth.identities (id uuid primary key default gen_random_uuid(), user_id uuid, identity_data jsonb)" -c "insert into auth.identities (user_id) select id from auth.users" \
    -c "insert into storage.objects (bucket_id, name, metadata) values ('avatars','b0000000-0000-0000-0000-000000000001/foto 1.jpg','{\"size\":\"9\",\"mimetype\":\"image/jpeg\"}')"
  # Sahte dosya sunucusu
  node -e "require('http').createServer((q,r)=>{ if(q.headers.authorization!=='Bearer deneme'){r.writeHead(401);return r.end();} r.end('fotograf!'); }).listen(8299,'127.0.0.1')" & SRV=$!; sleep 0.5
  export SUPABASE_URL=http://127.0.0.1:8299 SUPABASE_GIZLI=deneme
fi
export GNUPGHOME="$T/g"; mkdir -m 700 "$T/g"; gpg -q --batch --passphrase '' --quick-gen-key deneme rsa2048 default never 2>/dev/null
gpg --batch --quick-add-key --passphrase '' "$(gpg --batch --with-colons -k | awk -F: '/^fpr/{print $10; exit}')" rsa2048 encr never 2>/dev/null || true
gpg -q --armor --export > "$T/pub.asc"
DB_URL="$K" ANAHTAR="$T/pub.asc" tools/yedek/yedek.sh "$T/cikti"
mkdir "$T/ac"; gpg -q --batch -d "$T"/cikti/*.pgp 2>/dev/null | tar -C "$T/ac" -xz
tools/yedek/geri-yukle.sh --yerel akm_geri_test "$T/ac"
OZ="select format('select %L, md5(coalesce(string_agg(x::text, %L order by x::text), %L)) from (select %s from %s) x;', c.oid::regclass, '|', '', (select string_agg(quote_ident(attname), ',' order by attname) from pg_attribute where attrelid=c.oid and attnum>0 and not attisdropped), c.oid::regclass) from pg_class c where (c.relnamespace='public'::regnamespace and c.relkind='r') or c.oid in (to_regclass('auth.users'), to_regclass('auth.identities')) order by c.oid::regclass::text"
for d in "$K" akm_geri_test; do $Q -At -d "$d" -c "set timezone='UTC'" -c "$OZ" | $Q -At -d "$d" -c "set timezone='UTC'" -f - > "$T/$d"; done
diff "$T/$K" "$T/akm_geri_test" && echo "✓ $(wc -l < "$T/$K") tablo satır satır aynı"
# Güvenlik: canlı proje hedef gösterilirse durmalı
CANLI=$(sed -nE "s#.*'https://([a-z]+)\.supabase\.co' : .*#\1#p" src/lib/ortam.ts)
if HEDEF_URL="postgresql://postgres.$CANLI:x@localhost/postgres" tools/yedek/geri-yukle.sh --supabase "$T/ac" >"$T/c" 2>&1; then echo "✗ canlıya yazmaya izin verdi"; exit 1; fi
grep -q "DUR: hedef şu anki canlı" "$T/c" && echo "✓ canlı proje hedef olarak reddedildi"
[ -n "${KAYNAK:-}" ] || { [ "$(cat "$T"/ac/dosyalar/avatars/*/*.jpg)" = 'fotograf!' ] && echo "✓ yüklenen dosya yedekte"; }
# Kod canlıdan ileride olabilir: yeni tablo canlıda yokken de yedek alınır (1 Ocak 2027'de 0038 canlıya geçmeden main'e girince kalmıştı)
if [ -z "${KAYNAK:-}" ]; then
  $Q -d "$K" -c "drop table load_edits cascade" 2>/dev/null; DB_URL="$K" ANAHTAR="$T/pub.asc" tools/yedek/yedek.sh "$T/cikti2" >"$T/c" 2>&1 || { tail -5 "$T/c"; exit 1; }
  echo "✓ canlıda henüz olmayan yeni tablo yedeği bozmuyor"
  # Karşılaştırma gerçekten yakalıyor mu: eksik satır, eksik tablo, dolu yabancı tablo
  dene() { printf "$1" >"$T/1"; printf "$2" >"$T/2"; awk -F= "$(sed -n "/^awk -F= 'FNR==1/,/exit h}'/p" tools/yedek/yedek.sh | sed "1s/^awk -F= '//; \$s/}'.*/}/")" "$T/1" "$T/1" "$T/2" >/dev/null; }
  dene 'a=3\nb=1\n' 'a=3\nb=1\nc=0\n' && ! dene 'a=3\nb=1\n' 'a=2\nb=1\n' && ! dene 'a=3\nb=1\n' 'a=3\n' && ! dene 'a=3\n' 'a=3\nc=2\n' && echo "✓ eksik satır, eksik tablo ve fazladan dolu tablo yakalanıyor" || { echo "✗ yedek karşılaştırması"; exit 1; }
fi
