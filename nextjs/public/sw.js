/**
 * Service Worker da PWA (Progressive Web App)
 *
 * Como funciona e como usar:
 * 1. Registo: é registado automaticamente pelo `PwaProvider` (`src/providers/pwa-provider.tsx`)
 *    em `/sw.js` com `scope: "/"`.
 * 2. Atualização de versão: sempre que alterares ficheiros pré-cacheados ou a lógica deste
 *    ficheiro, incrementa `CACHE_VERSION` (ex.: "pwa-v2"). O evento `activate` apaga
 *    automaticamente as caches antigas.
 * 3. Pré-cache de páginas essenciais: adiciona em `PRECACHE_URLS` as rotas que devem estar
 *    disponíveis offline logo após a primeira visita (ex.: "/pt/dashboard", "/en/dashboard").
 *    Nota: evita colocar "/" aqui porque o `proxy.ts` redireciona "/" para "/pt" ou "/en";
 *    em vez disso, pré-cacheamos "/pt" e "/en" diretamente e fazemos fallback de "/" para "/pt"
 *    quando o utilizador está offline.
 */

const CACHE_VERSION = "pwa-v1";
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `runtime-${CACHE_VERSION}`;
const DEFAULT_LOCALE_HOME = "/pt";

/**
 * Recursos e páginas essenciais guardados imediatamente durante a instalação do Service Worker.
 * Todos os caminhos listados aqui devem responder com HTTP 200 (sem redirecionamentos).
 */
const PRECACHE_URLS = [
  "/pt",
  "/en",
  "/offline.html",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/apple-touch-icon.png",
  "/manifest.webmanifest",
];

/**
 * Evento `install`:
 * Executado uma vez quando uma nova versão do Service Worker é detetada.
 * Abre `STATIC_CACHE`, descarrega todos os itens de `PRECACHE_URLS` e chama `self.skipWaiting()`
 * para ativar o novo Service Worker sem esperar que o utilizador feche todos os separadores.
 */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

/**
 * Evento `activate`:
 * Executado após a instalação, quando o Service Worker assume controlo.
 * Remove caches de versões anteriores e chama `self.clients.claim()` para controlar
 * imediatamente as páginas abertas.
 */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/**
 * Evento `fetch`:
 * Interceta pedidos GET da mesma origem e aplica a estratégia adequada por tipo de recurso:
 * - Ignora `/api/*`, `/_next/webpack-hmr` (HMR em dev) e `/sw.js`.
 * - Navegação HTML (`request.mode === "navigate"`):
 *   Usa Network-First -> guarda páginas visitadas em `RUNTIME_CACHE` (cache dinâmico).
 *   Se estiver offline, devolve a página em cache; se a URL for "/", devolve "/pt" em cache;
 *   caso a rota nunca tenha sido visitada, devolve `/offline.html`.
 * - Assets imutáveis (`/_next/static/*`):
 *   Usa Cache-First (os nomes têm hash único por build).
 * - Outros recursos estáticos (imagens, fontes, CSS, SVGs):
 *   Usa Stale-While-Revalidate (devolve rápido da cache e atualiza em segundo plano).
 */
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Não cachear APIs dinâmicas, WebSocket/HMR de desenvolvimento nem o próprio sw.js
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/_next/webpack-hmr") ||
    url.pathname === "/sw.js"
  ) {
    return;
  }

  // 1. Páginas HTML (navegação): Network-First + Cache Dinâmico + Fallback Offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Guarda apenas respostas 200 válidas (não guarda redirecionamentos do proxy)
          if (response.ok && !response.redirected) {
            const copy = response.clone();
            caches
              .open(RUNTIME_CACHE)
              .then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request);
          if (cachedPage) {
            return cachedPage;
          }

          // Se a PWA abrir na raiz "/" offline, usa a página principal pré-cacheada
          if (url.pathname === "/") {
            const homeFallback = await caches.match(DEFAULT_LOCALE_HOME);
            if (homeFallback) {
              return homeFallback;
            }
          }

          const offlineFallback = await caches.match("/offline.html");
          return (
            offlineFallback ||
            new Response("Offline", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
          );
        }),
    );
    return;
  }

  // 2. Bundles JS/CSS com hash do Next.js (`/_next/static/`): Cache-First
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          return cached;
        }
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      }),
    );
    return;
  }

  // 3. Outros assets da mesma origem (imagens, ícones, manifest, etc.): Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches
              .open(RUNTIME_CACHE)
              .then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    }),
  );
});

/**
 * Evento `push`:
 * Recebe notificações enviadas pelo servidor via Web Push (VAPID) mesmo com a app fechada.
 * Espera um JSON com `{ title, body, icon, badge, url }` (ou texto simples em fallback).
 */
self.addEventListener("push", (event) => {
  if (!event.data) {
    return;
  }

  let payload = {
    title: "Next.js Template",
    body: "",
    icon: "/icon-192x192.png",
    badge: "/icon-192x192.png",
    url: "/",
  };

  try {
    const parsed = event.data.json();
    payload = { ...payload, ...parsed };
  } catch {
    payload.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon,
      badge: payload.badge,
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        url: payload.url || "/",
      },
    }),
  );
});

/**
 * Evento `notificationclick`:
 * Executado quando o utilizador toca numa notificação.
 * Fecha a notificação, reutiliza e foca uma janela aberta da app (navegando para `url`)
 * ou abre uma nova janela caso não exista nenhuma aberta.
 */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if ("focus" in client && client.url.includes(self.location.origin)) {
            client.navigate(targetUrl);
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      }),
  );
});
