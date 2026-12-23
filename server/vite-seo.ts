import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'
import { en } from '../src/i18n/en.ts'
import { ru } from '../src/i18n/ru.ts'
import { uz } from '../src/i18n/uz.ts'

const dicts = { uz, en, ru }
const LOCALE = { uz: 'uz_UZ', en: 'en_US', ru: 'ru_RU' }

interface PublicPage {
  path: string
  lang: keyof typeof dicts
  seo: 'home' | 'privacy' | 'terms' | 'cookies'
}

export const PAGES: PublicPage[] = [
  { path: '/', lang: 'uz', seo: 'home' },
  { path: '/en', lang: 'en', seo: 'home' },
  { path: '/ru', lang: 'ru', seo: 'home' },
  { path: '/privacy', lang: 'uz', seo: 'privacy' },
  { path: '/terms', lang: 'uz', seo: 'terms' },
  { path: '/cookies', lang: 'uz', seo: 'cookies' },
]
const HOMES = PAGES.filter((p) => p.seo === 'home')
const LINKS = '<p><a href="/">O‘zbekcha</a> <a href="/en">English</a> <a href="/ru">Русский</a></p>'

function siteUrl(env: Record<string, string | undefined> = process.env): string | null {
  const host = env.SITE_URL || env.VERCEL_PROJECT_PRODUCTION_URL
  if (!host) return null
  return (/^https?:\/\//.test(host) ? host : `https://${host}`).replace(/\/$/, '')
}

const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function alternates(site: string): [string, string][] {
  return [...HOMES.map((p): [string, string] => [p.lang, site + p.path]), ['x-default', `${site}/`]]
}

export function pageHtml(html: string, page: PublicPage, site: string | null): string {
  const [baseTitle, baseText] = uz.ui.seo.home as unknown as [string, string]
  const [title, text] = dicts[page.lang].ui.seo[page.seo] as unknown as [string, string]
  let out = html
    .replace(
      /<noscript[\s\S]*?<\/noscript\s*>/,
      () => `<noscript><h1>${esc(title)}</h1><p>${esc(text)}</p>${LINKS}</noscript>`,
    )
    .replaceAll(baseTitle, () => esc(title))
    .replaceAll(baseText, () => esc(text))
    .replace('<html lang="uz">', `<html lang="${page.lang}">`)
    .replace('content="uz_UZ"', `content="${LOCALE[page.lang]}"`)
  if (!site) return out
  const url = site + page.path
  const head = [`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`]
  if (page.seo === 'home')
    head.push(...alternates(site).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}" />`))
  const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'MoveMentor', url: `${site}/` }
  head.push(`<script type="application/ld+json">${JSON.stringify(website)}</script>`)
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'MoveMentor',
    url: `${site}/`,
    logo: `${site}/android-chrome-512x512.png`,
  }
  head.push(`<script type="application/ld+json">${JSON.stringify(organization)}</script>`)
  out = out
    .replaceAll('content="/social/', `content="${site}/social/`)
    .replace(
      '"operatingSystem": "Web",',
      `"operatingSystem": "Web", "url": "${url}", "image": "${site}/social/og-image.jpg?v=2", "isAccessibleForFree": true,`,
    )
    .replace('</head>', () => `  ${head.join('\n    ')}\n  </head>`)
  return out
}

export function notFoundHtml(html: string): string {
  const [title] = uz.ui.seo.notFound as unknown as [string, string]
  return html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />')
}

export function sitemap(site: string): string {
  const links = alternates(site)
    .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`)
    .join('')
  const urls = PAGES.map((p) => `  <url><loc>${site}${p.path}</loc>${p.seo === 'home' ? links : ''}</url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`
}

export function seo(): Plugin {
  const site = siteUrl()
  return {
    name: 'movementor-seo',
    apply: 'build',
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', 'Disallow: /api/']
      if (site) {
        robots.push(`Sitemap: ${site}/sitemap.xml`)
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(site) })
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots.join('\n')}\n` })
    },
    async writeBundle({ dir }) {
      if (!dir) return
      const html = await readFile(join(dir, 'index.html'), 'utf8')
      for (const page of PAGES) {
        const file = join(dir, page.path, 'index.html')
        await mkdir(dirname(file), { recursive: true })
        await writeFile(file, pageHtml(html, page, site))
      }
      await writeFile(join(dir, '404.html'), notFoundHtml(html))
    },
  }
}
