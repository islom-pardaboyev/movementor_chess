import { useEffect, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent } from 'react'
import './HoldButton.css'

const HOLD_MS = 900

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'type'> & {
  onConfirm: (button: HTMLButtonElement) => void
  question: string
}

export function HoldButton({ onConfirm, question, className = '', children, ...rest }: Props) {
  const [holding, setHolding] = useState(false)
  const timer = useRef(0)
  const stop = () => {
    window.clearTimeout(timer.current)
    setHolding(false)
  }
  const start = (button: HTMLButtonElement) => {
    window.clearTimeout(timer.current)
    setHolding(true)
    timer.current = window.setTimeout(() => {
      setHolding(false)
      onConfirm(button)
    }, HOLD_MS)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const isKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' '
  return (
    <button
      {...rest}
      type="button"
      className={`hold ${className}`}
      data-holding={holding || undefined}
      title="Hold to delete"
      onPointerDown={(e) => {
        if (e.button === 0) start(e.currentTarget)
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isKey(e)) return
        e.preventDefault()
        if (!e.repeat) start(e.currentTarget)
      }}
      onKeyUp={(e) => {
        if (!isKey(e)) return
        e.preventDefault()
        stop()
      }}
      onClick={(e) => {
        if (e.detail === 0 && window.confirm(question)) onConfirm(e.currentTarget)
      }}
    >
      {children}
    </button>
  )
}
