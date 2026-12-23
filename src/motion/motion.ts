export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lastPress: { x: number; y: number } | null = null

export function growFromPress(dialog: HTMLDialogElement) {
  if (!lastPress) return
  const x = lastPress.x - dialog.offsetLeft
  const y = lastPress.y - dialog.offsetTop
  dialog.style.transformOrigin = `${x}px ${y}px`
  dialog.classList.add('from-origin')
}

export function initMotion() {
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element).closest?.('button, a')
      if (!el) return
      const r = el.getBoundingClientRect()
      lastPress = { x: r.x + r.width / 2, y: r.y + r.height / 2 }
    },
    true,
  )
  let held: HTMLElement | null = null
  document.addEventListener('pointermove', (e) => {
    const card = (e.target as Element).closest?.<HTMLElement>('.spotlight')
    if (!card) return
    const r = card.getBoundingClientRect()
    card.style.setProperty('--mx', `${e.clientX - r.x}px`)
    card.style.setProperty('--my', `${e.clientY - r.y}px`)
  })
  document.addEventListener('pointermove', (e) => {
    const el = e.pointerType === 'mouse' && !calm() ? (e.target as Element).closest?.<HTMLElement>('.magnet') : null
    if (held && held !== el) {
      held.style.translate = ''
      const label = held.firstElementChild as HTMLElement | null
      if (label) label.style.translate = ''
    }
    held = el ?? null
    if (!el) return
    const r = el.getBoundingClientRect()
    const dx = (e.clientX - r.x - r.width / 2) / (r.width / 2)
    const dy = (e.clientY - r.y - r.height / 2) / (r.height / 2)
    el.style.translate = `${dx * 6}px ${dy * 5}px`
    const label = el.firstElementChild as HTMLElement | null
    if (label) label.style.translate = `${dx * 4}px ${dy * 3}px`
  })
}

export function rubber(v: number, min: number, max: number, give = 0.35) {
  if (v < min) return min - squash(min - v, give)
  if (v > max) return max + squash(v - max, give)
  return v
}
const squash = (over: number, give: number) => (1 - 1 / ((over * give) / 60 + 1)) * 60
