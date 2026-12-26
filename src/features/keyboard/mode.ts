import { modePhase, setModePhase } from './store.ts'

const PHONE = '(max-width: 767px)'

export const hasSidebar = () => !window.matchMedia(PHONE).matches && !!document.querySelector('.sb')

export function sidebarItems() {
  return [...document.querySelectorAll<HTMLElement>('.sb [data-k]')]
    .filter((el) => el.offsetParent !== null)
    .map((el) => ({ el, box: el.getBoundingClientRect() }))
    .sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left)
    .map(({ el }) => el)
}

function focusCurrent() {
  const items = sidebarItems()
  const current = items.find((el) => el.getAttribute('aria-current') === 'page')
  ;(current ?? items.find((el) => el.closest('.sb-nav')) ?? items[0])?.focus()
}

export function toggleMode() {
  if (modePhase() === 'on') {
    setModePhase('idle')
    ;(document.activeElement as HTMLElement | null)?.blur()
  } else if (hasSidebar()) {
    setModePhase('on')
    focusCurrent()
  }
}
