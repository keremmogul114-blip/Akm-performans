"""Web derlemesine 'ana ekrana ekle' desteği ekler: manifest, simgeler, iPhone etiketleri.

Kullanım: python3 tools/add-pwa.py dist /Akm-performans
(ikinci değer sitenin alt klasörü; kök adreste yayınlanıyorsa boş bırak)
"""
import json
import os
import sys
from pathlib import Path

dist = Path(sys.argv[1])
base = (sys.argv[2] if len(sys.argv) > 2 else '').rstrip('/')
ortam = os.environ.get('EXPO_PUBLIC_ORTAM', 'development')
ek = '' if ortam == 'production' else ' TEST'
(dist / 'surum.json').write_text(json.dumps({'ortam': ortam, 'surum': os.environ.get('EXPO_PUBLIC_BUILD', 'yerel')}), encoding='utf-8')

manifest = {
    'name': 'AKM Atletik Performans' + ek,
    'short_name': 'AKM' + ek,
    'description': 'Sporcu performans takibi: günlük durum, program, test, GPS.',
    'lang': 'tr',
    'start_url': f'{base}/',
    'scope': f'{base}/',
    'display': 'standalone',
    'orientation': 'any',
    'background_color': '#0B0D0C',
    'theme_color': '#0B0D0C',
    'icons': [
        {'src': f'{base}/icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
        {'src': f'{base}/icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
        {'src': f'{base}/icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
    ],
}
(dist / 'manifest.webmanifest').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')

tags = '\n'.join([
    f'<link rel="manifest" href="{base}/manifest.webmanifest">',
    f'<link rel="apple-touch-icon" href="{base}/icons/apple-touch-icon.png">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="AKM">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
    '<meta name="description" content="AKM Atletik Performans: sporcu performans takibi.">',
])
for name in ('index.html', '404.html'):
    f = dist / name
    if not f.exists():
        continue
    html = f.read_text(encoding='utf-8')
    if 'rel="manifest"' not in html:
        html = html.replace('</head>', tags + '\n</head>', 1)
    html = html.replace('<html lang="en">', '<html lang="tr">')
    f.write_text(html, encoding='utf-8')

# Çevrimdışı açılış: servis çalışanının saklayacağı dosya listesi ve derleme kimliği
import hashlib
files = sorted(str(f.relative_to(dist)).replace('\\', '/') for f in dist.rglob('*')
               if f.is_file() and f.name not in ('sw.js', 'precache.json', 'surum.json', '404.html', '.nojekyll', 'metadata.json')
               and f.suffix != '.mp4'  # hareket videoları yalnız açılınca iner
               and not str(f.relative_to(dist)).startswith('pdfjs'))  # PDF okuyucu yalnız gerekince indirilir
(dist / 'precache.json').write_text(json.dumps(files), encoding='utf-8')
h = hashlib.sha1()
for rel in files:
    h.update(rel.encode()); h.update((dist / rel).read_bytes())
sw = dist / 'sw.js'
if sw.exists():
    sw.write_text(sw.read_text(encoding='utf-8').replace("const VERSION = 'dev';", f"const VERSION = '{h.hexdigest()[:12]}';", 1), encoding='utf-8')
print('PWA eklendi:', dist, base or '/', '·', len(files), 'dosya saklanacak')
