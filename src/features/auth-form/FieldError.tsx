import { Icon } from '../../components/Icons.tsx'
import './auth-form.css'

export function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null
  return (
    <p className="af-error" id={id} role="alert">
      <Icon name="warn" size={18} width={2} />
      <span>{text}</span>
    </p>
  )
}
