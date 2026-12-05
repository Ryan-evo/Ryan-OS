const VERSION = '__RYAN_VERSION__';
const SHELL = __RYAN_FILES__;
const DOCUMENT = '__RYAN_DOCUMENT__';
const CACHE = `ryan-os-v4-shell:${self.registration.scope}:${VERSION}`;
const URLS = new Map(Object.entries(SHELL).map(([path,hash]) =>
  [new URL(path, self.registration.scope).href,hash]));

async function valid(response, hash) {
  if (!response?.ok || response.redirected) return false;
  const bytes = await response.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('') === hash;
}

async function verify(cache, repair = false) {
  for (const [url,hash] of URLS) {
    if (await valid(await cache.match(url), hash)) continue;
    if (!repair) return false;
    const response = await fetch(url, {credentials:'same-origin', cache:'reload'});
    if (!await valid(response.clone(), hash)) return false;
    await cache.put(url,response);
    if (!await valid(await cache.match(url), hash)) return false;
  }
  return true;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...URLS.keys()].map(url => new Request(url, {cache:'reload'})));
    if (!await verify(cache)) throw new Error('应用文件回读校验失败');
    // Publish the verified shell even when an older tab stays open.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!['inspect-shell-cache','repair-shell-cache'].includes(event.data?.type) || !port) return;
  event.waitUntil(caches.open(CACHE).then(async cache => {
    port.postMessage({ complete: await verify(cache, event.data.type === 'repair-shell-cache') });
  }).catch(() => port.postMessage({ complete: false })));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  if (event.request.mode === 'navigate') {
    if (!['./', './index.html', './repair', './repair.html'].map(path => new URL(path, self.registration.scope).pathname)
      .includes(url.pathname)) return;
    if (url.pathname.endsWith('/repair') || url.pathname.endsWith('/repair.html')) return;
    event.respondWith(caches.open(CACHE).then(async cache => {
      const entry=await cache.match(new URL(DOCUMENT,self.registration.scope));
      if(!entry)return fetch(event.request);
      if(DOCUMENT==='index.html')return entry;
      return new Response(entry.body,{headers:{'Content-Type':'text/html; charset=utf-8'}});
    }));
  } else if (URLS.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => await cache.match(event.request) || fetch(event.request)));
  }
});
