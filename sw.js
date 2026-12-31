/* Strings Coach: keeps a copy of the coach on the device so it opens on poor or no internet.
   The page and its scripts: always the newest from the site when it answers within 6 seconds, otherwise the saved copy.
   Libraries, models, sounds, icons: the saved copy first, refreshed quietly for next time.
   Only this site's own files are ever saved. Practice data is not kept here (see "Save or restore everything" in index.html).
   Change VERSION to make every device drop its saved copy. */
const VERSION='sc-1', CACHE='strings-coach-'+VERSION;
const SHELL=['./','manifest.webmanifest','ws/workshop.js',
 'lib/three-r128.min.js','lib/OrbitControls-r128.js','lib/GLTFLoader-r128.js','lib/vexflow-4.2.3.js',
 'lib/fonts/inter-latin-400-normal.woff2','lib/fonts/inter-latin-500-normal.woff2','lib/fonts/inter-latin-600-normal.woff2','lib/fonts/inter-latin-700-normal.woff2',
 'lib/fonts/spectral-latin-600-normal.woff2','lib/fonts/spectral-latin-400-italic.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(ks=>Promise.all(ks.filter(k=>k.startsWith('strings-coach-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const keep=async(key,r)=>{if(r&&r.status===200&&r.type==='basic'){try{await(await caches.open(CACHE)).put(key,r)}catch(_){/* device full: carry on without a copy */}}};
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url),scope=new URL(self.registration.scope);
 if(q.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||q.headers.has('range'))return;
 const rel=u.pathname.slice(scope.pathname.length),page=q.mode==='navigate';
 if(page&&rel!==''&&rel!=='index.html')return;
 const key=page?scope.href:u.origin+u.pathname;
 const net=fetch(q).then(r=>{const c=r.clone();e.waitUntil(keep(key,c));return r});
 e.waitUntil(net.catch(()=>{}));
 const saved=()=>caches.open(CACHE).then(c=>c.match(key));
 if(page||rel.startsWith('ws/')||rel==='manifest.webmanifest'){
  e.respondWith((async()=>{
   const first=await Promise.race([net.then(r=>r.ok?r:null).catch(()=>null),new Promise(s=>setTimeout(s,6000,null))]);
   return first||(await saved())||net})());
 }else e.respondWith(saved().then(r=>r||net));
});
