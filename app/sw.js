const cache='fixfirst-shell-validated-5'
const files=['index.html','paper.css','rules.js','ticket.js','mark.svg','manifest.webmanifest'].map(name=>new URL(name,self.location.href).href)
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const url=e.request.url===self.registration.scope?files[0]:e.request.url
 if(e.request.method==='GET'&&files.includes(url))e.respondWith(caches.open(cache).then(c=>c.match(url)).then(hit=>hit||fetch(e.request)))
}
