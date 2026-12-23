// Офлайн жұмыс: tools/mksw.py жасаған, қолмен өзгертпеңіз
const V = 'infosphere-0.3.0-3c3dbec0';
const PRE = ["./", "index.html", "styles.css", "format.js", "pito.js", "app.js", "py-worker.js", "manifest.webmanifest", "content/algo.txt", "content/arith.txt", "content/cyclon.txt", "content/dict.txt", "content/files.txt", "content/func.txt", "content/lists.txt", "content/logic.txt", "content/matrix.txt", "content/planets.js", "content/start.txt", "content/strings.txt", "content/vars.txt", "content/while.txt", "fonts/JetBrainsMono-500-cyrillic-ext.woff2", "fonts/JetBrainsMono-500-cyrillic.woff2", "fonts/JetBrainsMono-500-latin-ext.woff2", "fonts/JetBrainsMono-500-latin.woff2", "fonts/JetBrainsMono-700-cyrillic-ext.woff2", "fonts/JetBrainsMono-700-cyrillic.woff2", "fonts/JetBrainsMono-700-latin-ext.woff2", "fonts/JetBrainsMono-700-latin.woff2", "fonts/Nunito-600-cyrillic-ext.woff2", "fonts/Nunito-600-cyrillic.woff2", "fonts/Nunito-600-latin-ext.woff2", "fonts/Nunito-600-latin.woff2", "fonts/Nunito-700-cyrillic-ext.woff2", "fonts/Nunito-700-cyrillic.woff2", "fonts/Nunito-700-latin-ext.woff2", "fonts/Nunito-700-latin.woff2", "fonts/Nunito-800-cyrillic-ext.woff2", "fonts/Nunito-800-cyrillic.woff2", "fonts/Nunito-800-latin-ext.woff2", "fonts/Nunito-800-latin.woff2", "fonts/Nunito-900-cyrillic-ext.woff2", "fonts/Nunito-900-cyrillic.woff2", "fonts/Nunito-900-latin-ext.woff2", "fonts/Nunito-900-latin.woff2", "fonts/fonts.css", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "icons/maskable-512.png", "pyodide/pyodide-lock.json", "pyodide/pyodide.asm.mjs", "pyodide/pyodide.asm.wasm", "pyodide/pyodide.mjs", "pyodide/python_stdlib.zip", "img/st/algo.webp", "img/st/arith.webp", "img/st/cyclon.webp", "img/st/dict.webp", "img/st/files.webp", "img/st/func.webp", "img/st/lists.webp", "img/st/logic.webp", "img/st/matrix.webp", "img/st/start.webp", "img/st/strings.webp", "img/st/vars.webp", "img/st/while.webp"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(PRE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('infosphere') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok && r.type === 'basic') c.put(e.request, r.clone());
    return r;
  }));
});
