import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { deckOf } from '../../features/wrapped/deck.ts'
import { fontRules, loadFonts, PROBES, type FontFile } from '../../features/wrapped/fonts.ts'
import type { CardId, WrappedData } from '../../features/wrapped/types.ts'
import type { Lang } from '../../i18n/context.ts'
import { Card } from './cards/Card.tsx'

const SIZES = { story: [1080, 1920], post: [1080, 1350] } as const
type Format = keyof typeof SIZES

const SVG_NS = 'http://www.w3.org/2000/svg'
const XHTML_NS = 'http://www.w3.org/1999/xhtml'
const OFFSCREEN = 'position:fixed;left:-20000px;top:0;pointer-events:none;'
const PROBE = 60
const DARK = 100
const LINE_SLACK = 2
const SKIPPED = /^(animation|transition|will-change|perspective-origin|-webkit-locale|d$|--)/
const ALWAYS = new Set(['font-family', 'text-wrap-mode'])

const plain = new Map<string, Map<string, string>>()

function defaultsOf(el: Element, pen: ShadowRoot) {
  const key = `${el.namespaceURI} ${el.localName}`
  const known = plain.get(key)
  if (known) return known
  const blank = document.createElementNS(el.namespaceURI, el.localName)
  pen.append(blank)
  const style = getComputedStyle(blank)
  const values = new Map([...style].map((p) => [p, style.getPropertyValue(p)]))
  blank.remove()
  plain.set(key, values)
  return values
}

function fitsOneLine(el: Element) {
  const range = document.createRange()
  const tops: number[] = []
  for (const node of el.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue
    range.selectNodeContents(node)
    for (const rect of range.getClientRects()) tops.push(rect.top)
  }
  return tops.length > 0 && Math.max(...tops) - Math.min(...tops) < LINE_SLACK
}

function freeze(from: Element, to: Element, pen: ShadowRoot) {
  const style = getComputedStyle(from)
  const usual = defaultsOf(from, pen)
  let css = ''
  for (const p of style) {
    if (SKIPPED.test(p)) continue
    const value = style.getPropertyValue(p)
    if (ALWAYS.has(p) || value !== usual.get(p)) css += `${p}:${value};`
  }
  if (fitsOneLine(from)) css += 'white-space:nowrap;'
  to.setAttribute('style', css)
  to.removeAttribute('class')
  for (let i = 0; i < from.children.length; i++) freeze(from.children[i]!, to.children[i]!, pen)
}

const probeStrip = (fonts: FontFile[], y: number) =>
  `<rect x="0" y="${y}" width="100%" height="${PROBE}" fill="#fff"/>` +
  fonts
    .map(
      (f, i) =>
        `<text x="${i * PROBE + 10}" y="${y + 45}" font-family="${f.family}" font-weight="800" font-size="40" fill="#000">${PROBES[f.subset]}</text>`,
    )
    .join('')

async function drawnImage(src: string, fonts: FontFile[], height: number): Promise<HTMLImageElement> {
  const canvas = document.createElement('canvas')
  canvas.width = PROBE * fonts.length
  canvas.height = PROBE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const inked = (i: number) => {
    const { data } = ctx.getImageData(i * PROBE, 0, PROBE, PROBE)
    for (let p = 0; p < data.length; p += 4) if (data[p]! < DARK) return true
    return false
  }
  for (let load = 0; load < 4; load++) {
    const img = new Image()
    img.src = src
    await img.decode()
    for (let look = 0; look < 25; look++) {
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, PROBE)
      ctx.drawImage(img, 0, height, canvas.width, PROBE, 0, 0, canvas.width, PROBE)
      const ok = fonts.every((_, i) => inked(i))
      await new Promise((resolve) => setTimeout(resolve, 40))
      if (ok) return img
    }
  }
  throw new Error('fonts did not load')
}

export const fileName = (d: WrappedData, id: CardId, format: Format = 'story') => {
  const no = String(deckOf(d).indexOf(id) + 1).padStart(2, '0')
  return `movementor-wrapped-${d.year}-${d.user}-${no}-${id}${format === 'post' ? '-4x5' : ''}.png`
}

export async function pictureOf(id: CardId, d: WrappedData, lang: Lang, format: Format = 'story'): Promise<File> {
  await Promise.resolve()
  const [width, height] = SIZES[format]
  const host = document.createElement('div')
  const pen = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  host.style.cssText = `${OFFSCREEN}width:${width}px;height:${height}px`
  pen.style.cssText = `all:initial;${OFFSCREEN}`
  document.body.append(host, pen)
  const root = createRoot(host)
  try {
    flushSync(() => root.render(<Card id={id} d={d} lang={lang} still />))
    const card = host.firstElementChild!
    const fonts = await loadFonts(card.textContent ?? '')
    await Promise.all([...card.querySelectorAll('img')].map((img) => img.decode().catch(() => {})))
    const copy = card.cloneNode(true) as Element
    freeze(card, copy, pen.attachShadow({ mode: 'open' }))
    copy.setAttribute('xmlns', XHTML_NS)
    const body = new XMLSerializer().serializeToString(copy)
    const svg =
      `<svg xmlns="${SVG_NS}" width="${width}" height="${height + PROBE}"><style>${fontRules(fonts)}</style>` +
      `<foreignObject x="0" y="0" width="${width}" height="${height}">${body}</foreignObject>${probeStrip(fonts, height)}</svg>`
    const img = await drawnImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, fonts, height)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d')!.drawImage(img, 0, 0)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('toBlob')
    return new File([blob], fileName(d, id, format), { type: 'image/png' })
  } finally {
    root.unmount()
    host.remove()
    pen.remove()
  }
}

export async function allPictures(d: WrappedData, lang: Lang): Promise<File[]> {
  const files: File[] = []
  for (const id of deckOf(d)) {
    if (id === 'brilliant' && d.brilliant.status === 'searching') continue
    files.push(await pictureOf(id, d, lang))
  }
  files.push(await pictureOf('summary', d, lang, 'post'))
  return files
}
