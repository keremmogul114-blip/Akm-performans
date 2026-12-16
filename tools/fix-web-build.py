# Expo web çıktısında alt çizgiyle başlayan adları yeniden adlandırır
import os, sys, re
root = sys.argv[1]
os.rename(os.path.join(root, '_expo'), os.path.join(root, 'xpo'))
js = os.path.join(root, 'xpo/static/js/web')
ren = {}
for f in os.listdir(js):
    if f.startswith('_') or f.startswith('+'):
        n = 'm' + f.lstrip('_+')
        os.rename(os.path.join(js, f), os.path.join(js, n)); ren[f] = n
for d, _, fs in os.walk(root):
    for f in fs:
        if not f.endswith(('.js', '.html')): continue
        p = os.path.join(d, f); s = open(p, encoding='utf-8').read(); o = s
        s = s.replace('/_expo/', '/xpo/').replace('"_expo/', '"xpo/')
        for a, b in ren.items(): s = s.replace(a, b)
        if s != o: open(p, 'w', encoding='utf-8').write(s)
print(ren)

# Adresleri göreli yap: sayfa bir alt klasörde açılsa da dosyalar bulunsun
for d, _, fs in os.walk(root):
    for f in fs:
        if not f.endswith(('.js', '.html')): continue
        p = os.path.join(d, f); s = open(p, encoding='utf-8').read(); o = s
        for q in ('"', "'", '`'):
            s = s.replace(q + '/xpo/', q + './xpo/').replace(q + '/assets/', q + './assets/')
        s = s.replace('href="/favicon.ico"', 'href="./favicon.ico"')
        if f == 'index.html':
            s = s.replace('<head>', '<head>\n    <script src="./base.js"></script>', 1).replace('lang="en"', 'lang="tr"')
        if s != o: open(p, 'w', encoding='utf-8').write(s)
open(os.path.join(root, 'base.js'), 'w').write(
    "document.write('<base href=\"' + location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + '\">');\n")
