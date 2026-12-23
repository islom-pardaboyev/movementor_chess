import { useState } from 'react'
import './Switch.css'

export function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (on: boolean) => void }) {
  const [moved, setMoved] = useState(false)
  return (
    <button
      type="button"
      className="sw"
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-moved={moved || undefined}
      onClick={() => {
        setMoved(true)
        onChange(!on)
      }}
    />
  )
}
