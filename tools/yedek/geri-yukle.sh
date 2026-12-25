#!/usr/bin/env bash
# Yedeği geri yükler. Hedef BOŞ olmalı (kullanıcı varsa durur); var olan verinin üstüne yazmaz.
#   geri-yukle.sh --yerel <akm_… veritabanı adı> <açılmış yedek klasörü>   → yerel denemeyi sıfırdan kurar
#   HEDEF_URL=… geri-yukle.sh --supabase <açılmış yedek klasörü>            → YENİ ve boş bir Supabase projesine
# Şema migration dosyalarından kurulur, sonra veriler yüklenir. Adımlar: docs/YEDEKLEME.md
set -euo pipefail
cd "$(dirname "$0")/../.."
Q="psql -X -q -v ON_ERROR_STOP=1"
CANLI=$(sed -nE "s#.*'https://([a-z]+)\.supabase\.co' : .*#\1#p" src/lib/ortam.ts)
if [ "$1" = --yerel ]; then HEDEF="$2"; Y="$3"; tests/db/kur.sh "$HEDEF" >/dev/null
else
  [ "$1" = --supabase ] && [ -n "${HEDEF_URL:-}" ] || { echo "Kullanım için dosyanın başına bak"; exit 1; }
  HEDEF="$HEDEF_URL"; Y="$2"
  [ -n "$CANLI" ] || { echo "Canlı proje adı okunamadı"; exit 1; }
  case "$HEDEF" in *"$CANLI"*) echo "DUR: hedef şu anki canlı proje. Geri yükleme yalnız yeni, boş projeye yapılır."; exit 1;; esac
  [ "$($Q -At -d "$HEDEF" -c 'select count(*) from auth.users')" = 0 ] || { echo "DUR: hedefte kullanıcı var, boş değil."; exit 1; }
  if [ "$($Q -At -d "$HEDEF" -c "select to_regclass('public.profiles') is null")" = t ]; then
    YENI=$(echo "$HEDEF" | grep -oE '[a-z]{20}' | head -1); [ -n "$YENI" ] || { echo "Hedef proje adı adresten okunamadı"; exit 1; }
    $Q -d "$HEDEF" -f docs/yeni-proje.sql # yeni projede varsayılan izinler canlıdan geniş; migration'lardan önce daraltılır
    for f in supabase/migrations/*.sql; do echo "· $(basename "$f")"; sed "s/$CANLI/$YENI/g" "$f" | $Q -1 -d "$HEDEF" -f - >/dev/null; done
  fi
fi
# Deneme veritabanındaki hesap tablosu gerçeğinden dar: yedekte olup burada olmayan sütunlar metin olarak eklenir
if [ "$1" = --yerel ]; then
  pg_restore --data-only -t users -t identities -f - "$Y/veri.dump" | { grep -E '^COPY auth\.' || true; } | while read -r _ tablo sutun; do
    [ "$tablo" = auth.identities ] && $Q -d "$HEDEF" -c "create table if not exists auth.identities (id uuid primary key)" 2>/dev/null
    echo "$sutun" | sed -E 's/^\((.*)\) FROM.*/\1/; s/, /\n/g' | while read -r s; do echo "alter table $tablo add column if not exists $s text;"; done | $Q -d "$HEDEF" -f - 2>/dev/null
  done
fi
# Migration'ların eklediği hazır satırlar yedektekiyle değişir; tetikleyiciler yükleme sırasında çalışmaz (bildirim gitmez)
{
  echo "begin; set local session_replication_role = replica;"
  $Q -At -d "$HEDEF" -c "select format('delete from public.%I;', relname) from pg_class where relnamespace='public'::regnamespace and relkind='r'"
  pg_restore --data-only --no-owner -f - "$Y/veri.dump" | grep -vE "^(SET (session_replication_role|transaction_timeout|default_)|\\\\(un)?restrict)"
  echo "commit;"
} | $Q -d "$HEDEF" -f - >/dev/null
# Bağlantı denetimi: sahipsiz satır kalmamalı
$Q -d "$HEDEF" -c "do \$\$ declare r record; n bigint; begin
  for r in select conrelid::regclass t, confrelid::regclass h, conname,
      (select string_agg(format('t.%I = h.%I', a.attname, b.attname), ' and ') from unnest(conkey, confkey) k(x, y) join pg_attribute a on a.attrelid=conrelid and a.attnum=x join pg_attribute b on b.attrelid=confrelid and b.attnum=y) esit,
      (select string_agg(format('t.%I is not null', a.attname), ' and ') from unnest(conkey) x join pg_attribute a on a.attrelid=conrelid and a.attnum=x) dolu
    from pg_constraint where contype='f' and connamespace='public'::regnamespace loop
    execute format('select count(*) from %s t where %s and not exists (select 1 from %s h where %s)', r.t, r.dolu, r.h, r.esit) into n;
    if n > 0 then raise exception 'Sahipsiz satır: % % (%)', r.t, r.conname, n; end if;
  end loop; end \$\$"
[ "$1" = --yerel ] || { [ -z "${SUPABASE_GIZLI:-}" ] || node tools/yedek/dosya.mjs yukle "$Y/dosyalar.json" "$Y/dosyalar"; }
echo "✓ Geri yüklendi: $($Q -At -d "$HEDEF" -c 'select count(*) from auth.users') hesap"
