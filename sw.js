const version='ritmo-v5';
const assets=['./','./index.html','./style.css','./timer.js','./app.js','./alertas.js','./sons.js','./RitmoAlertas.js','./manifest.webmanifest?v=5','./widget.js','./favicon.png?v=5','./apple-touch-icon.png?v=5','./icon-192.png?v=5','./icon-512.png?v=5'];
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(assets.map(a=>new Request(a,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('ritmo-v')&&key!==version)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    const hit=await cache.match(req.mode==='navigate'?'./':req);
    return hit||fetch(req);
  })());
});
