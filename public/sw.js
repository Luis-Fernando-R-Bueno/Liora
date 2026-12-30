const CACHE_NAME = 'controle-gastos-pwa-v27'
const APP_SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
]
const CACHEABLE_DESTINATIONS = new Set([
  'font',
  'image',
  'manifest',
  'script',
  'style',
  'worker',
])

self.addEventListener('install', (event) => {
  event.waitUntil(precacheApp().then(() => self.skipWaiting()))
})

// O JS e o CSS têm nomes gerados a cada build e são baixados antes de o service
// worker assumir a página. Por isso são localizados no HTML e guardados já na
// instalação, para o app abrir offline depois do primeiro acesso.
async function precacheApp() {
  const cache = await caches.open(CACHE_NAME)
  await cache.addAll(APP_SHELL_URLS)

  const page = await cache.match('/index.html')
  const html = await page.text()
  const assetUrls = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(
    (match) => match[1],
  )

  await cache.addAll([...new Set(assetUrls)])

  // As fontes só aparecem dentro do CSS.
  const fontUrls = []

  for (const url of assetUrls.filter((assetUrl) => assetUrl.endsWith('.css'))) {
    const stylesheet = await cache.match(url)
    const css = await stylesheet.text()
    fontUrls.push(...(css.match(/\/assets\/[^"')]+\.woff2/g) ?? []))
  }

  await cache.addAll([...new Set(fontUrls)])
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const requestUrl = new URL(request.url)

  if (request.method !== 'GET' || requestUrl.origin !== self.location.origin) {
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigationRequest(request))
    return
  }

  if (CACHEABLE_DESTINATIONS.has(request.destination)) {
    event.respondWith(handleCacheableRequest(request))
  }
})

async function handleNavigationRequest(request) {
  try {
    const networkResponse = await fetch(request)

    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME)
      cache.put('/index.html', networkResponse.clone())
    }

    return networkResponse
  } catch {
    const cachedResponse = await caches.match('/index.html')

    return cachedResponse || caches.match('/')
  }
}

async function handleCacheableRequest(request) {
  const cachedResponse = await caches.match(request)

  if (cachedResponse) {
    return cachedResponse
  }

  const networkResponse = await fetch(request)

  if (networkResponse.ok) {
    const cache = await caches.open(CACHE_NAME)
    cache.put(request, networkResponse.clone())
  }

  return networkResponse
}


