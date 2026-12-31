/* يفتح الموقع بدون نت: يحفظ الصفحة ومكتبة Firebase والخطوط في الجهاز. لا يلمس بيانات المستخدم، فهي في الصفحة نفسها (sn…).
   الصفحة من النت أولاً حتى يصل التحديث فوراً، والمحفوظة إذا انقطع أو تأخر 3 ثوان.
   رقم Firebase هنا مثل رقمه في الصفحة. عند تغييره غيّر الاثنين */
const C="miras-1",PG=new URL("health-tracker.html",self.registration.scope).href,FB="https://www.gstatic.com/firebasejs/10.12.2/firebase-";
const net=(q,o)=>fetch(q,o).then(async r=>{if(r.ok&&!r.redirected){const c=await caches.open(C);await c.put(q,r.clone()).catch(()=>{})}return r});
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(Promise.all([net(PG,{cache:"reload"}),...["app","auth","firestore"].map(x=>net(FB+x+".js"))]))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith("miras-")&&k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!="GET")return;
  if(q.mode=="navigate"){if(u.origin+u.pathname!=PG)return;
    const n=net(PG,{cache:"no-cache"});e.waitUntil(n.catch(()=>{}));
    e.respondWith((async()=>{const h=await caches.match(PG);if(!h)return n;
      return Promise.race([n.then(r=>r.ok?r:h,()=>h),new Promise(r=>setTimeout(()=>r(h),3000))])})());return}
  const fix=u.hostname=="fonts.gstatic.com"||u.hostname=="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/"),fresh=u.hostname=="fonts.googleapis.com"||u.origin==location.origin&&/\.(png|webmanifest)$/.test(u.pathname);
  if(!fix&&!fresh)return;
  e.respondWith(caches.match(q.url).then(h=>{if(h&&fix)return h;const n=net(q.url,{mode:"cors",credentials:"omit"});if(h){e.waitUntil(n.catch(()=>{}));return h}return n}))});
