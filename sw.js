const version='fit2027-v8.1'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','app.js','weight.js','diary.js','photo.js','training.js','coach.js','black.css','meals.js','sync.js','manifest.webmanifest','192.png','smity-touch.png','512.png'].map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(e.request.method==='GET' && e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(version).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request).then(r=>{if(r.ok&&['food.onnx','ort.wasm.min.js','ort-wasm.wasm'].includes(new URL(e.request.url).pathname.split('/').pop()))c.put(e.request,r.clone()).catch(()=>{});return r})))
}
