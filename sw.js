const IMAGES = /art\.gametdb\.com|steamstatic\.com|upload\.wikimedia\.org/;
self.addEventListener('fetch', e => {
  if(!IMAGES.test(e.request.url)) return;
  e.respondWith(caches.open('covers-v1').then(async cache => {
    const hit = await cache.match(e.request);
    if(hit) return hit;
    const res = await fetch(e.request);
    if(res.ok || res.type === 'opaque') cache.put(e.request, res.clone()).catch(() => {});
    return res;
  }));
});
