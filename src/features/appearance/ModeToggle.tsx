import { Icon } from '../../components/Icons.tsx'
import { setAppearance, useAppearance } from './store.ts'

export function ModeToggle({ toLight, toDark, className }: { toLight: string; toDark: string; className: string }) {
  const light = useAppearance() === 'light'
  const label = light ? toDark : toLight
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      title={label}
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        const from = e.detail
          ? { x: e.clientX, y: e.clientY }
          : { x: box.left + box.width / 2, y: box.top + box.height / 2 }
        setAppearance(light ? 'dark' : 'light', from)
      }}
    >
      <Icon name={light ? 'moon' : 'sun'} size={20} width={2} className="sb-i" />
      <span>{label}</span>
    </button>
  )
}
