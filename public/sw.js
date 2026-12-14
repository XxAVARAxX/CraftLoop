const OFFLINE = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>CraftLoop</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#111;color:#fff;font-family:system-ui;text-align:center"><div><h1>You’re offline</h1><p style="color:#aaa">Connect to the internet to see new crafts.</p><button onclick="location.reload()" style="margin-top:12px;padding:12px 22px;border:0;border-radius:10px;color:#fff;font-weight:700;background:linear-gradient(135deg,#FF6B3D,#3DD6C4)">Try again</button></div>';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
