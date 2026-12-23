const CACHE = 'movementor-v3'
const SHELL = '/index.html'

async function precache() {
  const cache = await caches.open(CACHE)
  const res = await fetch(SHELL, { cache: 'reload' })
  const html = await res.clone().text()
  await cache.put(SHELL, res)
  await cache.add('/theme-init.js').catch(() => {})
  const assets = [...new Set(html.match(/\/assets\/[^"')\s]+\.(?:js|css)/g) ?? [])]
  await Promise.all(assets.map((a) => cache.add(a).catch(() => {})))
}

self.addEventListener('install', (e) => {
  e.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

const cacheFirst = async (req) => {
  const cache = await caches.open(CACHE)
  const hit = await cache.match(req, { ignoreVary: true })
  if (hit) return hit
  const res = await fetch(req)
  if (res.ok) cache.put(req, res.clone())
  return res
}

const page = async (req) => {
  const cache = await caches.open(CACHE)
  try {
    const res = await fetch(req)
    if (res.ok && res.headers.get('content-type')?.includes('text/html')) cache.put(SHELL, res.clone())
    return res
  } catch {
    return (await cache.match(SHELL, { ignoreVary: true })) ?? Response.error()
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return
  if (req.mode === 'navigate') return e.respondWith(page(req))
  if (url.pathname === '/theme-init.js') return e.respondWith(fetch(req).catch(() => caches.match(req)))
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/engine/')) return e.respondWith(cacheFirst(req))
  if (/\.(png|svg|webmanifest)$/.test(url.pathname)) return e.respondWith(cacheFirst(req))
})
