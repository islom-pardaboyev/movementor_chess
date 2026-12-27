import { useId, useState } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import type { NameInputProps, PlayerHit } from './types.ts'
import { useNameSearch } from './useNameSearch.ts'
import './name-search.css'

export function NameInput({ value, onValue, onBlur, onKeyDown, ...input }: NameInputProps) {
  const { t: T } = useT()
  const t = T.ui.nameSearch
  const id = useId()
  const [typed, setTyped] = useState<string | null>(null)
  const [active, setActive] = useState(-1)
  const query = typed !== null && typed === value ? typed : null
  const { hits, searching, none } = useNameSearch(query)
  const open = searching || none || hits.length > 0
  const current = hits.length ? Math.min(active, hits.length - 1) : -1

  const close = () => {
    setTyped(null)
    setActive(-1)
  }
  const pick = (hit: PlayerHit) => {
    onValue(hit.username)
    close()
  }

  return (
    <div className="ns">
      <input
        {...input}
        value={value}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={current >= 0 ? `${id}-${current}` : undefined}
        onChange={(e) => {
          onValue(e.target.value)
          setTyped(e.target.value)
          setActive(-1)
        }}
        onBlur={(e) => {
          close()
          onBlur?.(e)
        }}
        onKeyDown={(e) => {
          if (hits.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault()
            const step = e.key === 'ArrowDown' ? 1 : -1
            setActive((current + step + hits.length + (current < 0 && step < 0 ? 1 : 0)) % hits.length)
          } else if (open && e.key === 'Escape') {
            e.preventDefault()
            close()
          } else if (e.key === 'Enter' && current >= 0) {
            e.preventDefault()
            pick(hits[current]!)
          } else {
            if (e.key === 'Enter') close()
            onKeyDown?.(e)
          }
        }}
      />
      <div className="ns-pop" hidden={!open}>
        <p className="ns-state" role="status">
          {searching && <Icon name="spin" size={16} width={3} className="spinning" />}
          {searching ? t.searching : none ? t.none : ''}
        </p>
        <ul className="ns-list" id={id} role="listbox" aria-label={t.list}>
          {hits.map((hit, i) => (
            <li
              key={hit.username}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === current}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(hit)}
            >
              <b>{hit.username}</b>
              <small>{[hit.name, hit.country].filter(Boolean).join(' · ')}</small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
