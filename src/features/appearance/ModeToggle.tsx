import { Icon } from '../../components/Icons.tsx'
import { setAppearance, useAppearance } from './store.ts'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { toLight: string; toDark: string; text?: string }

export function ModeToggle({ toLight, toDark, text, ...rest }: Props) {
  const light = useAppearance() === 'light'
  const label = light ? toDark : toLight
  return (
    <button
      type="button"
      {...rest}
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
      <Icon name={light === !text ? 'moon' : 'sun'} size={20} width={2} className="sb-i" />
      <span className={text ? 'sb-lb' : undefined}>{text ?? label}</span>
    </button>
  )
}
