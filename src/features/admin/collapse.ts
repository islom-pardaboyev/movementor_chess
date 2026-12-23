import { calm } from '../../motion/motion.ts'

export async function collapseAway(row: HTMLElement, remove: () => Promise<boolean>) {
  const gap = parseFloat(getComputedStyle(row.parentElement!).rowGap) || 0
  row.style.overflow = 'hidden'
  const fold = row.animate(
    [
      { height: `${row.offsetHeight}px`, boxSizing: 'border-box' },
      {
        height: 0,
        minHeight: 0,
        paddingBlock: 0,
        borderBlockWidth: 0,
        marginBottom: `${-gap}px`,
        opacity: 0,
        boxSizing: 'border-box',
      },
    ],
    { duration: calm() ? 0 : 280, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)', fill: 'forwards' },
  )
  await fold.finished.catch(() => {})
  const ok = await remove()
  if (!ok) {
    fold.cancel()
    row.style.overflow = ''
  }
  return ok
}
