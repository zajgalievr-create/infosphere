#!/usr/bin/env python3
"""sw.js-ті қайта жасайды: сайттағы негізгі файлдарды алдын ала кэштейді.
Қолдану: python3 tools/mksw.py  (app2 папкасынан). Нұсқа app.js ішіндегі VER-ден алынады."""
import os, re, json, hashlib
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
ver = re.search(r"VER = '([^']+)'", open('app.js', encoding='utf-8').read()).group(1)
files = ['./', 'index.html', 'styles.css', 'format.js', 'pito.js', 'python.js', 'app.js', 'py-worker.js', 'manifest.webmanifest']
for d in ['content', 'fonts', 'icons', 'pyodide', 'img/st']:
    for f in sorted(os.listdir(d)):
        if f.startswith('.') or f.endswith('_a.webp'): continue
        files.append(f'{d}/{f}')
h = hashlib.sha1()
for f in files[1:]: h.update(open(f, 'rb').read())
tag = f'{ver}-{h.hexdigest()[:8]}'
open('sw.js', 'w', encoding='utf-8').write(f"""// Офлайн жұмыс: tools/mksw.py жасаған, қолмен өзгертпеңіз
const V = 'infosphere-{tag}';
const PRE = {json.dumps(files, ensure_ascii=False)};
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(PRE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('infosphere') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {{
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {{
    const hit = await c.match(e.request, {{ ignoreSearch: true }});
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok && r.type === 'basic') c.put(e.request, r.clone());
    return r;
  }}));
}});
""")
print(tag, len(files), 'files')
