#!/usr/bin/env bash
# Ekran testlerini ayrı test veritabanlarında aynı anda çalıştırır. Önce web derlemesi (dist) hazır olmalı.
set -uo pipefail
cd "$(dirname "$0")/../.."
kur() { tests/db/kur.sh "akm_$1" >/dev/null && psql -X -q -v ON_ERROR_STOP=1 -d "akm_$1" -f tests/db/10_ornek.sql >/dev/null; }
cikti=$(mktemp -d); pids=()
for t in ${@:-roller kuyruk mesaj akis gunluk kisi program ekran yuk}; do ( kur "$t" && TEST_DB="akm_$t" timeout 300 node "tests/web/$t.test.mjs" ) >"$cikti/$t" 2>&1 & pids+=($!); done
kod=0; for p in "${pids[@]}"; do wait "$p" || kod=1; done
cat "$cikti"/*; rm -r "$cikti"; exit $kod
