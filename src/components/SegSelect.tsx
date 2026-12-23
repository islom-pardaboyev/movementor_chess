import { Dropdown } from './Dropdown.tsx'
import { Seg } from '../motion/Seg.tsx'
import './SegSelect.css'

interface Props<T extends string | number> {
  label: string
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
  className?: string
}

export function SegSelect<T extends string | number>({ label, value, options, onChange, className = '' }: Props<T>) {
  return (
    <div className="segsel">
      <Seg className={className} role="group" aria-label={label}>
        {options.map(([id, text]) => (
          <button
            key={id}
            type="button"
            className={id === value ? 'on' : ''}
            aria-pressed={id === value}
            onClick={() => onChange(id)}
          >
            {text}
          </button>
        ))}
      </Seg>
      <Dropdown
        buttonClassName="ed-input"
        label={label}
        value={value}
        options={options.map(([id, text]) => ({ value: id, label: text }))}
        onChange={onChange}
      />
    </div>
  )
}
