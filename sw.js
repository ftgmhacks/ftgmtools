const CACHE="ftgm-tools-v3";
const ASSETS=["./","./index.html","./css/style.css","./js/app.js","./js/pwa.js","./js/guard.js","./icons/ftgm-logo.png","./manifest.json"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).catch(()=>{}));});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim());});
self.addEventListener("fetch",e=>{
 const req=e.request;
 if(req.method!=="GET") return;
 const url=new URL(req.url);
 if(url.pathname.endsWith("/js/config/tools.config.js")){
   e.respondWith(fetch(req,{cache:"no-store"}).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r;}).catch(()=>caches.match(req)));
   return;
 }
 if(req.mode==="navigate"){
   e.respondWith(fetch(req).catch(()=>caches.match("./index.html")));
   return;
 }
 if(url.origin!==location.origin) return;
 e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r;})));
});
