import { useState } from 'react'
import './Switch.css'

interface Props {
  on: boolean
  label: string
  onChange: (on: boolean) => void
  disabled?: boolean
}

export function Switch({ on, label, onChange, disabled }: Props) {
  const [moved, setMoved] = useState(false)
  return (
    <button
      type="button"
      className="sw"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      data-moved={moved || undefined}
      onClick={() => {
        setMoved(true)
        onChange(!on)
      }}
    />
  )
}
