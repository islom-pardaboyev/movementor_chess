import { useEffect, useLayoutEffect, useRef, type HTMLAttributes } from 'react'

export function Seg({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  const prev = useRef<{ x: number; y: number } | null>(null)
  const place = () => {
    const box = ref.current
    const on = box?.querySelector<HTMLElement>(':scope > .on')
    if (!box || !on || !box.offsetWidth) return
    const x = on.offsetLeft
    const y = on.offsetTop
    const lag = (forward: boolean) => (forward ? '0.07s' : '0s')
    if (prev.current && (prev.current.x !== x || prev.current.y !== y)) {
      const right = x > prev.current.x
      const down = y > prev.current.y
      box.style.setProperty('--dl', lag(right))
      box.style.setProperty('--dr', lag(!right))
      box.style.setProperty('--dt', lag(down))
      box.style.setProperty('--db', lag(!down))
    }
    prev.current = { x, y }
    box.style.setProperty('--l', `${x}px`)
    box.style.setProperty('--t', `${y}px`)
    box.style.setProperty('--r', `${box.clientWidth - x - on.offsetWidth}px`)
    box.style.setProperty('--b', `${box.clientHeight - y - on.offsetHeight}px`)
    box.classList.add('glide')
  }
  useLayoutEffect(place)
  useEffect(() => {
    const watch = new ResizeObserver(place)
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [])
  return (
    <div ref={ref} className={`seg ${className}`} {...rest}>
      {children}
    </div>
  )
}
