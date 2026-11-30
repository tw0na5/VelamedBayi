// Velamed PWA: yalnız uygulama kabuğu önbelleği. Supabase API/realtime asla önbelleğe alınmaz.
// Strateji: aynı kaynak (index.html, js) ağ-öncelikli → çevrimiçiyken her zaman son sürüm, çevrimdışıyken önbellek. Sabit sürümlü CDN dosyası önbellek-öncelikli.
const V='velamed-kabuk-v7',K=['/','/index.html','/config.js','/manifest.webmanifest','/js/cihaz.js','/js/dogrula.js','/js/harita.js','/js/kayit.js','/js/oneri.js','/js/pano.js','/js/rapor.js','/js/stok.js','/js/yonetici.js','/ikonlar/ikon-192.png','/ikonlar/ikon-512.png','/ikonlar/maskable-512.png'],CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
const ok=u=>u.origin===location.origin||u.href===CDN;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(K.concat(CDN).map(u=>c.add(u).catch(()=>0)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='temizle')e.waitUntil(caches.keys().then(a=>Promise.all(a.map(k=>caches.delete(k)))))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!ok(u)||/\.supabase\.(co|in)$/.test(u.hostname))return;
 e.respondWith(caches.open(V).then(async c=>{
  const yedek=async()=>await c.match(r,{ignoreSearch:r.mode==='navigate'})||(r.mode==='navigate'?await c.match('/'):null)||Response.error();
  if(u.href===CDN){const m=await c.match(r);if(m)return m}
  try{const x=await fetch(r);if(x&&x.ok&&(x.type==='basic'||x.type==='cors'))e.waitUntil(c.put(r,x.clone()).catch(()=>0));return x}catch(_){return yedek()}}))});
