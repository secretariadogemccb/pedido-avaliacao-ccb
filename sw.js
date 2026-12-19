// Cache isolado pela versão e pelo endereço do repositório.
const VERSION = '5.0.0';
const SCOPE = self.registration.scope;
const CACHE = 'cartas-ccb-v' + VERSION + ':' + SCOPE;
const INDEX = './index.html?v=' + VERSION;
const baseFiles = [
  './css/style.css', './js/app.js', './js/date.js', './js/pdf.js', './vendor/pdf-lib.js',
  './assets/logo.png', './assets/icon-192.png', './assets/icon-512.png',
  './assets/previa-musico.png', './assets/previa-organista.png',
  './assets/modelo-musico.pdf', './assets/modelo-organista.pdf', './manifest.webmanifest'
];
const FILES = ['./', './index.html', INDEX, './atualizar-v5.html', './atualizar-v4.html', ...baseFiles.map(file=>file+'?v='+VERSION)];
const absolute = path => new URL(path,SCOPE).href;
const known = new Set(FILES.map(absolute));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(file=>new Request(absolute(file),{cache:'reload'})));
    // Impede ativar uma versão nova se o host ainda estiver entregando o HTML antigo.
    const html = await (await cache.match(absolute(INDEX))).text();
    if (!html.includes('name="app-version" content="'+VERSION+'"')) {
      await caches.delete(CACHE);
      throw new Error('O servidor ainda não disponibilizou a versão '+VERSION);
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name === CACHE || !name.startsWith('cartas-ccb-v')) continue;
      if (name.endsWith(':'+SCOPE)) {
        await caches.delete(name);
      } else if (/^cartas-ccb-v\d+\.\d+\.\d+$/.test(name)) {
        // Caches legados, potencialmente compartilhados: apague somente os arquivos deste repositório.
        const legacy = await caches.open(name);
        for (const request of await legacy.keys()) {
          if (request.url.startsWith(SCOPE)) await legacy.delete(request);
        }
        if (!(await legacy.keys()).length) await caches.delete(name);
      }
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(SCOPE)) return;
  const local = new URL(SCOPE);
  const indexPath = new URL('index.html',SCOPE).pathname;
  const isAppNavigation = event.request.mode === 'navigate' && (url.pathname === local.pathname || url.pathname === indexPath);
  if (!isAppNavigation && !known.has(url.href)) return; // Nunca cacheia conteúdo desconhecido.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isAppNavigation) {
      const shell = await cache.match(absolute(INDEX));
      if (shell) return shell;
    }
    const cached = await cache.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request,{cache:'reload'});
      if (response.ok && known.has(url.href)) await cache.put(event.request,response.clone());
      return response;
    } catch (_) {
      return Response.error();
    }
  })());
});
