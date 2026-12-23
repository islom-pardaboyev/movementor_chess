import { LineIcon } from '../../components/LineIcon.tsx'

export function AdminAlert({ text }: { text: string }) {
  if (!text) return null
  return (
    <div className="adm-alert" role="alert">
      <LineIcon name="warning" size={18} />
      <span>{text}</span>
    </div>
  )
}
