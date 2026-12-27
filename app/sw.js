// Keeps the app's own files on the device, so that it opens without internet.
const C='lq-4.0.0-1d1f626ebf',A='/app/';
self.addEventListener('install',e=>e.waitUntil(fetch(A+'files.json',{cache:'no-store'}).then(r=>r.json()).then(async j=>{const c=await caches.open(C);await c.addAll([A,A+'files.json',...j.files.map(f=>A+f),...j.extra.map(f=>A+f)].map(u=>new Request(u,{cache:'reload'})));await self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lq-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method==='GET'&&u.origin===location.origin&&u.pathname.startsWith(A))e.respondWith(caches.open(C).then(c=>c.match(u.pathname)).then(r=>r||fetch(e.request)))});
