#!/usr/bin/env bash
# Gerçek bir Supabase sunucusunda (Docker; giriş, API, dosya deposu) baştan sona kurtarma provası, yalnız uydurma kişilerle:
# kur → kullanıcı ve fotoğraf ekle → yedekle ve şifrele → sunucuyu tamamen sil → boş sunucuya geri yükle → API'den sına → eski şifreyle gir.
# Gerekli: docker, node, gpg, psql/pg_dump 17; yedek.sh'nin yerel denemesi için PGHOST/PGPORT/PGUSER. Yaklaşık 2 dakika.
set -euo pipefail
cd "$(dirname "$0")/../.."
T=$(mktemp -d); P="$T/prova"; mkdir "$P"
export SUPABASE_TELEMETRY_DISABLED=1
SB() { (cd "$P" && npx --yes supabase@3.8.0 "$@"); }
son() { SB stop --no-backup >/dev/null 2>&1 || true; rm -rf "$T"; }; trap son EXIT
SB init --yes >/dev/null 2>&1
sed -i -E 's/"project_id": "[^"]*"/"project_id": "akm-tam-prova"/' "$P/supabase/config.jsonc"
ac() {
  SB start -x studio,imgproxy,edge-runtime,logflare,vector,mailpit,postgres-meta,supavisor > "$T/hata" 2>&1 || { tail -20 "$T/hata"; exit 1; }
  SB status -o json > "$T/durum" 2>/dev/null
  oku() { node -p "const s=require('fs').readFileSync('$T/durum','utf8'); JSON.parse(s.slice(s.indexOf('{')))['$1']"; }
  SUPABASE_URL=$(oku API_URL); SUPABASE_GIZLI=$(oku SECRET_KEY); ACIK_ANAHTAR=$(oku PUBLISHABLE_KEY); export SUPABASE_URL SUPABASE_GIZLI ACIK_ANAHTAR
  # Betik yeni projenin adını adresten okur; yerelde ad adresin sonuna yazılır
  HEDEF_URL="$(oku DB_URL)?application_name=provaprovaprovaprova"; export HEDEF_URL
}
Q="psql -X -q -At -v ON_ERROR_STOP=1"
echo "1 · Kaynak sunucu"; ac
CANLI=$(sed -nE "s#.*'https://([a-z]+)\.supabase\.co' : .*#\1#p" src/lib/ortam.ts)
$Q -d "$HEDEF_URL" -f docs/yeni-proje.sql
for f in supabase/migrations/*.sql; do sed "s/$CANLI/provaprovaprovaprova/g" "$f" | $Q -1 -d "$HEDEF_URL" -f - >/dev/null 2>"$T/hata" || { echo "$f"; cat "$T/hata"; exit 1; }; done
SIFRE="prova-$RANDOM$RANDOM"; export SIFRE
node tests/db/tam-prova.mjs ekle
$Q -d "$HEDEF_URL" -c "begin; set local session_replication_role=replica;
  update profiles p set role = split_part(u.email,'@',1), approved_at = now() from auth.users u where u.id = p.id and u.email in ('antrenor@akm.test','veli@akm.test');
  update profiles p set approved_at = now() where role = 'sporcu';
  insert into guardians (parent_id, athlete_id, relation, consent_at) select v.id, s.id, 'anne', now() from auth.users v, auth.users s where v.email='veli@akm.test' and s.email='sporcu@akm.test';
  commit"
node tests/db/tam-prova.mjs yaz
echo "2 · Yedek"
export GNUPGHOME="$T/g"; mkdir -m 700 "$GNUPGHOME"; gpg -q --batch --passphrase '' --quick-gen-key prova default default never 2>/dev/null; gpg -q --armor --export > "$T/pub.asc"
DB_URL="$HEDEF_URL" ANAHTAR="$T/pub.asc" tools/yedek/yedek.sh "$T/cikti" 2>&1 | tail -4
mkdir "$T/ac"; gpg -q --batch -d "$T"/cikti/*.pgp 2>/dev/null | tar -C "$T/ac" -xz
$Q -d "$HEDEF_URL" -f tests/db/parmak_izi.sql > "$T/once"
echo "3 · Sunucu siliniyor, boş sunucuya geri yükleniyor"; SB stop --no-backup >/dev/null 2>&1; ac
[ "$($Q -d "$HEDEF_URL" -c "select to_regclass('public.profiles') is null")" = t ] || { echo "✗ yeni sunucu boş değil"; exit 1; }
tools/yedek/geri-yukle.sh --supabase "$T/ac" >"$T/geri" 2>&1 || { tail -5 "$T/geri"; exit 1; }; tail -2 "$T/geri"
$Q -d "$HEDEF_URL" -f tests/db/parmak_izi.sql | diff "$T/once" - >/dev/null && echo "✓ şema, kurallar ve izinler aynı" || { echo "✗ şema farklı"; exit 1; }
node tools/yedek/dogrula.mjs "$T/ac"
node tests/db/tam-prova.mjs sina
if tools/yedek/geri-yukle.sh --supabase "$T/ac" >"$T/geri" 2>&1; then echo "✗ dolu projeye yazdı"; exit 1; fi; grep -q "boş değil" "$T/geri" && echo "✓ dolu projenin üstüne yazmayı reddetti"
