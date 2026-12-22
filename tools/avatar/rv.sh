i0=$1;i1=$2;node sheet.mjs $3 600 $i0 $i1 v && python3 fin.py $(seq $i0 $((i1-1)))
