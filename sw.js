// ecoBymie — Service Worker
// Met l'appli en cache pour l'ouvrir hors connexion et instantanément.
// Les données restent dans le navigateur (IndexedDB) : le service worker n'y touche pas.

const CACHE_NAME = 'economat-698a6af713';
const LIB_CACHE = 'economat-libs-v1';
const CORE_ASSETS = ["./", "./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE_NAME).then(function(cache){ return cache.addAll(CORE_ASSETS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE_NAME && k !== LIB_CACHE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var url = new URL(e.request.url);

  // Bibliothèques (PDF, lecture de PDF, OCR) : gardées en cache après la
  // première utilisation, pour fonctionner ensuite sans connexion.
  // Le détourage (4,6 Mo) et le lecteur de photos (30 Mo) aussi : téléchargés une seule fois.
  if(url.hostname === 'cdnjs.cloudflare.com' || /\/modeles\/.+\.(onnx|wasm|js|json)$/.test(url.pathname)){
    e.respondWith(caches.open(LIB_CACHE).then(function(c){
      return c.match(e.request).then(function(hit){
        return hit || fetch(e.request).then(function(res){ if(res.ok||res.type==='opaque') c.put(e.request, res.clone()); return res; });
      });
    }));
    return;
  }
  if(url.origin !== location.origin) return;

  var accept = e.request.headers.get('accept') || '';
  var isHTML = e.request.mode === 'navigate' || accept.indexOf('text/html') !== -1;
  if(isHTML){
    // Réseau d'abord : récupère les mises à jour, cache si hors connexion
    e.respondWith(fetch(e.request).then(function(res){
      var copy = res.clone(); caches.open(CACHE_NAME).then(function(c){ c.put(e.request, copy); }); return res;
    }).catch(function(){
      return caches.match(e.request).then(function(r){ return r || caches.match('./index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(cached){
    return cached || fetch(e.request).then(function(res){
      var copy = res.clone(); caches.open(CACHE_NAME).then(function(c){ c.put(e.request, copy); }); return res;
    });
  }));
});

// ── Notifications de messages (Web Push) ──
// Le serveur envoie {title, body, ch, tag, id}. On affiche la notification,
// on met une pastille sur l'icône de l'appli, et un toucher ouvre la conversation.
self.addEventListener('push', function(e){
  var d = {};
  try{ d = e.data ? e.data.json() : {}; }catch(x){ d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'ecoBymie';
  var opt = {
    body: d.body || 'Nouveau message',
    tag: d.tag || 'chat',
    renotify: true,
    icon: new URL((CORE_ASSETS.filter(function(a){ return /icon-192/.test(a); })[0] || './icon-192.png'), self.registration.scope).href,
    badge: new URL((CORE_ASSETS.filter(function(a){ return /icon-192/.test(a); })[0] || './icon-192.png'), self.registration.scope).href,
    data: { ch: d.ch || 'general', id: d.id || 0 }
  };
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list){
    // appli ouverte et visible : elle se met à jour toute seule (sauf iPhone, qui exige d'afficher)
    var ios = /iPhone|iPad|iPod/.test(self.navigator.userAgent || '');
    var vis = list.some(function(c){ return c.visibilityState === 'visible'; });
    list.forEach(function(c){ c.postMessage({ type: 'chat-push', ch: opt.data.ch, id: opt.data.id }); });
    try{ if(self.navigator.setAppBadge) self.navigator.setAppBadge(); }catch(x){}
    if(vis && !ios) return;
    return self.registration.showNotification(title, opt);
  }));
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var ch = (e.notification.data && e.notification.data.ch) || 'general';
  var url = self.registration.scope + 'index.html#chat=' + encodeURIComponent(ch);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list){
    for(var i = 0; i < list.length; i++){
      var c = list[i];
      if(c.url.indexOf(self.registration.scope) === 0){
        c.postMessage({ type: 'chat-open', ch: ch });
        return c.focus ? c.focus() : c;
      }
    }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
