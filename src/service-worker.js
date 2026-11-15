const CACHE = "iscrev-notes-v10.14"
const ASSETS = [
    "./",
    "./diario.html",
    "./manifest.json",
    "./assets/css/diario.css",
    "./assets/css/style.css",
    "./assets/js/diario.js",
    "./assets/js/site-nav.js",
    "./assets/js/ui.js",
    "./assets/img/favicon.svg",
    "./assets/img/apple-touch-icon.png",
    "./assets/js/diario/app/actions.js",
    "./assets/js/diario/app/autosave.js",
    "./assets/js/diario/app/events.js",
    "./assets/js/diario/app/init.js",
    "./assets/js/diario/app/state.js",
    "./assets/js/diario/editor/export.js",
    "./assets/js/diario/editor/markdown.js",
    "./assets/js/diario/editor/pen.js",
    "./assets/js/diario/infra/storage.js",
    "./assets/js/diario/shared/utils.js",
    "./assets/js/diario/ui/dialogs.js",
    "./assets/js/diario/ui/fullscreen.js",
    "./assets/js/diario/ui/i18n.js",
    "./assets/js/diario/ui/keyboard.js",
    "./assets/js/diario/ui/modes.js",
    "./assets/js/diario/ui/sidebar.js",
    "./assets/js/diario/ui/toast.js",
    "./assets/js/diario/ui/toolbar.js"
]

const OPTIONAL_ASSETS = [
    "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css",
    "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js",
    "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,500;1,400&family=Dancing+Script:wght@600&family=JetBrains+Mono:wght@400;500&display=swap"
]

self.addEventListener("install", e => {
    e.waitUntil(
        caches.open(CACHE).then(cache =>
            cache.addAll(ASSETS)
                .then(() => Promise.all(
                    OPTIONAL_ASSETS.map(asset => cache.add(asset).catch(() => undefined))
                ))
                .then(() => self.skipWaiting())
        )
    );
});

self.addEventListener("activate", e => {
    e.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", e => {
    // Ignora requisições que não são GET
    if (e.request.method !== 'GET') {
        return;
    }

    e.respondWith(
        caches.open(CACHE).then(cache => {
            return cache.match(e.request).then(response => {
                // Stale-While-Revalidate: busca na rede em paralelo para atualizar o cache
                const fetchPromise = fetch(e.request).then(networkResponse => {
                    if (networkResponse && networkResponse.status === 200) {
                        cache.put(e.request, networkResponse.clone());
                    }
                    return networkResponse;
                }).catch(() => {
                    // Fallback silencioso offline
                });
                // Retorna a resposta do cache se disponível, senão, aguarda a rede.
                return response || fetchPromise;
            });
        })
    );
});
