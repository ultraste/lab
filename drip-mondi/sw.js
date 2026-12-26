const V="mondi-11",F="mondi-caratteri";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
/* la copia nuova si installa solo se e' arrivata tutta: se un file manca resta al lavoro quella di prima */
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"no-cache"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V&&x!=F&&x.startsWith("mondi-")).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const cerca=q=>caches.open(V).then(c=>c.match(q.mode=="navigate"?"./":q,{ignoreSearch:true}));
/* prima la rete, ma si tiene solo una risposta buona: una pagina d'errore non deve mai prendere il posto del gioco */
async function mio(e){const q=e.request;let r=null;try{r=await fetch(q,{cache:"no-cache"})}catch(x){}
 if(r&&r.ok){if(r.status==200&&!r.redirected){const c=r.clone(),k=q.mode=="navigate"?"./":q;e.waitUntil(caches.open(V).then(x=>x.put(k,c)).catch(()=>{}))}return r}
 return await cerca(q)||r||Response.error()}
/* i caratteri di Google non cambiano: una volta presi restano */
async function caratteri(e){const q=e.request,c=await caches.open(F),z=await c.match(q);if(z)return z;const r=await fetch(q);if(r.ok){const k=r.clone();e.waitUntil(c.put(q,k).catch(()=>{}))}return r}
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!="GET")return;const u=new URL(q.url);if(u.origin==location.origin){if(u.href.startsWith(self.registration.scope))e.respondWith(mio(e))}else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caratteri(e))});
