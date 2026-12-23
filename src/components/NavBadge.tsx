import { useEffect, useState } from 'react'

const seen = new Map<string, number>()

export function NavBadge({ id, n, label, tone }: { id: string; n: number | null; label: string; tone?: 'warn' }) {
  const [pops, setPops] = useState(0)
  useEffect(() => {
    if (n === null) return
    if (n > (seen.get(id) ?? 0)) setPops((v) => v + 1)
    seen.set(id, n)
  }, [id, n])
  if (!n) return null
  return (
    <span
      key={pops}
      className={`sb-badge${tone ? ` ${tone}` : ''}${pops ? ' bump' : ''}`}
      role="status"
      aria-label={`${label}: ${n}`}
    >
      {n}
    </span>
  )
}
