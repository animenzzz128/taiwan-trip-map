/* keeps the last working copy of the page, so the plan opens without a signal; always asks the network first */
const C='tw-page-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(C),r=await fetch('./',{cache:'no-cache'});if(!r.ok)return;const t=await r.clone().text();await c.put('./',r);await c.addAll([...t.matchAll(/src="([a-z]+\.js[^"]*)"/g)].map(m=>m[1]))})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('tw-page-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 const key=q.mode==='navigate'?'./':u.pathname+u.search;
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(key);if(old&&u.searchParams.has('v'))return old;
  const net=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const copy=r.clone();if(u.searchParams.has('v'))for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname)await c.delete(k);await c.put(key,copy)}return r});
  if(!old)return net;
  return Promise.race([net.then(r=>r.ok?r:old),new Promise(ok=>setTimeout(ok,4000,old))]).catch(()=>old)})())});
