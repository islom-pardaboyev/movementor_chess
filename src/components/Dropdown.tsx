import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from './Icons.tsx'
import './Dropdown.css'

interface DropdownOption<T extends string | number> {
  value: T
  label: string
  short?: string
  lang?: string
}

interface Props<T extends string | number> {
  label: string
  value: T
  options: readonly DropdownOption<T>[]
  onChange: (value: T) => void
  className?: string
  buttonClassName?: string
}

export function Dropdown<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className = '',
  buttonClassName = '',
}: Props<T>) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [place, setPlace] = useState<{ x: 'left' | 'right'; y: 'down' | 'up' } | null>(null)
  const selected = options.findIndex((o) => o.value === value)
  const current = options[selected]

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const show = () => {
    const box = root.current!.getBoundingClientRect()
    const need = menu.current!.scrollHeight + 12
    const below = window.innerHeight - box.bottom - (window.innerWidth < 768 ? 70 : 0)
    setPlace({
      x: box.left + box.width / 2 > window.innerWidth / 2 ? 'right' : 'left',
      y: below < need && box.top > need ? 'up' : 'down',
    })
    setActive(Math.max(0, selected))
    setOpen(true)
  }

  const pick = (i: number) => {
    const next = options[i]
    setOpen(false)
    if (next && next.value !== value) onChange(next.value)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const key = e.key
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        e.preventDefault()
        show()
      }
      return
    }
    if (key === 'Tab') return setOpen(false)
    const n = options.length
    let next: number | null = null
    if (key === 'ArrowDown') next = Math.min(n - 1, active + 1)
    else if (key === 'ArrowUp') next = Math.max(0, active - 1)
    else if (key === 'Home') next = 0
    else if (key === 'End') next = n - 1
    else if (key === 'Enter' || key === ' ') pick(active)
    else if (key === 'Escape') setOpen(false)
    else if (key.length === 1) {
      const after = options.map((_, i) => (active + 1 + i) % n)
      next = after.find((i) => options[i].label.toLowerCase().startsWith(key.toLowerCase())) ?? null
    } else return
    e.preventDefault()
    e.stopPropagation()
    if (next !== null) setActive(next)
  }

  return (
    <div ref={root} className={`dd ${className}`} data-open={open || undefined} data-x={place?.x} data-y={place?.y}>
      <button
        type="button"
        role="combobox"
        className={`dd-btn ${buttonClassName}`}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={(e) => {
          e.currentTarget.focus()
          if (open) setOpen(false)
          else show()
        }}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => {
          if (e.key === ' ') e.preventDefault()
        }}
        onBlur={() => setOpen(false)}
      >
        <span className="dd-value" lang={current?.lang}>
          {current?.short ?? current?.label}
        </span>
        <Icon name="next" size={14} width={2.4} className="dd-chevron" />
      </button>
      <ul
        ref={menu}
        id={id}
        className="dd-menu"
        role="listbox"
        aria-label={label}
        onMouseDown={(e) => e.preventDefault()}
      >
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={o.value === value}
            className={`dd-option${i === active ? ' on' : ''}`}
            lang={o.lang}
            onPointerMove={() => setActive(i)}
            onClick={() => pick(i)}
          >
            <span>{o.label}</span>
            <Icon name="check" size={16} width={2.4} className="dd-check" />
          </li>
        ))}
      </ul>
    </div>
  )
}
