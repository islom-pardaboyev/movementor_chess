const COOLDOWN_MS = 60_000
const KEY = 'chunk-recover-at'

interface Deps {
  urls: string[]
  online: boolean
  now: number
  read: () => number | null
  write: (at: number) => void
  refetch: (url: string) => Promise<unknown>
  reload: () => void
}

export async function recoverChunks({ urls, online, now, read, write, refetch, reload }: Deps) {
  const last = read()
  if (!online || (last !== null && now - last < COOLDOWN_MS)) return
  write(now)
  const assets = [...new Set(urls)].filter((url) => url.includes('/assets/'))
  await Promise.allSettled(assets.map(refetch))
  reload()
}

export function initChunkRecovery() {
  window.addEventListener('vite:preloadError', (event) => {
    const failed = /https?:\/\/\S+/.exec(String((event as Event & { payload?: unknown }).payload))?.[0]
    const linked = [...document.querySelectorAll<HTMLLinkElement | HTMLScriptElement>('link[href], script[src]')]
    void recoverChunks({
      urls: [
        ...(failed ? [failed] : []),
        ...linked.map((el) => ('href' in el ? el.href : el.src)),
        ...performance.getEntriesByType('resource').map((e) => e.name),
      ],
      online: navigator.onLine,
      now: Date.now(),
      read: () => {
        try {
          return Number(sessionStorage.getItem(KEY)) || null
        } catch {
          return Date.now()
        }
      },
      write: (at) => sessionStorage.setItem(KEY, String(at)),
      refetch: (url) => fetch(url, { cache: 'reload' }),
      reload: () => window.location.reload(),
    })
  })
}
