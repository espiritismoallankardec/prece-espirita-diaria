// Prece Espírita Diária (versão com assinatura): o app abre sem internet depois da primeira visita.
// As preces vêm do Supabase e nunca passam por este cache; o próprio app guarda a cópia do assinante.
const V = 'prece-v4';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'favicon.png', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/apple-touch-icon.png', 'vendor/supabase.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const proprio = u.origin === location.origin;
  const biblioteca = u.hostname.endsWith('fonts.googleapis.com') || u.hostname.endsWith('fonts.gstatic.com');
  if (!proprio && !biblioteca) return; // Supabase e o resto: direto na internet
  e.respondWith(fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(k => k.put(r, c)); } return res; })
    .catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || (proprio && r.mode === 'navigate' ? caches.match('index.html') : undefined))));
});
