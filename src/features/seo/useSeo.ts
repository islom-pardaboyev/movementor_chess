import { useEffect } from 'react'
import { useT } from '../../i18n/index.tsx'
import type { SeoPage } from './types.ts'

function meta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.append(el)
  }
  el.content = content
}

export function useSeo(page: SeoPage, { noindex = false, title }: { noindex?: boolean; title?: string } = {}) {
  const { t: T } = useT()
  const [fallback, description] = T.ui.seo[page]
  const full = title ? `${title} | MoveMentor` : fallback!
  useEffect(() => {
    document.title = full
    meta('name', 'description', description!)
    meta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    meta('property', 'og:title', full)
    meta('property', 'og:description', description!)
    meta('name', 'twitter:title', full)
    meta('name', 'twitter:description', description!)
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) {
      canonical.href = new URL(location.pathname, canonical.href).href
      meta('property', 'og:url', canonical.href)
    }
  }, [full, description, noindex])
}
