#!/usr/bin/env bash
# Boş test veritabanını supabase/migrations dosyalarından sırayla kurar.
# Kullanım: PGHOST/PGUSER… ayarlı iken  tests/db/kur.sh <veritabanı adı> [son migration no]
# Güvenlik: yalnız yerel sunucuya bağlanır; canlı veritabanı adresi verilirse durur.
set -euo pipefail
cd "$(dirname "$0")/../.."
DB="${1:-akm_test}"; LAST="${2:-9999}"
case "${PGHOST:-localhost}" in localhost|127.0.0.1|/*) ;; *) echo "Yalnız yerel test sunucusu kullanılabilir: $PGHOST"; exit 1;; esac
case "$DB" in akm_*) ;; *) echo "Test veritabanı adı akm_ ile başlamalı"; exit 1;; esac
Q="psql -X -q -v ON_ERROR_STOP=1"
export PGOPTIONS="-c client_min_messages=error"
$Q -d postgres -c "drop database if exists $DB" -c "create database $DB"
$Q -d "$DB" -c "alter database $DB set search_path = \"\$user\", public, extensions" -f tests/db/00_taklit.sql
for f in supabase/migrations/*.sql; do
  n=$(basename "$f" | cut -c1-4); [ "$n" \> "$LAST" ] && break
  # pg_net ve pg_cron testte taklit edilir
  sed -E '/^create extension if not exists pg_(net|cron)/d' "$f" | $Q -d "$DB" -f - >/dev/null || { echo "HATA: $f"; exit 1; }
done
echo "Kuruldu: $DB"
