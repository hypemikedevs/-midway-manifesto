const version='midway-monsters-3.0.1'
const assets=['./','index.html','style.css','app.js','game.js','audio.js','manifest.webmanifest','icon180.png','icon192.png','icon512.png','cover.jpg',...Array.from({length:6},(_,i)=>'page'+(i+1)+'.jpg'),'art/anton.ttf',...['arrival',0,1,2,3].map(f=>'art/'+f+'.webp'),...['club','week','edition-2026-12-21'].map(f=>'data/'+f+'.json')]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('midway-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(version).then(async cache=>await cache.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})
