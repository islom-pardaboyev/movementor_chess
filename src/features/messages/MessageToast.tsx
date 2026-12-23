import { useEffect } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import './messages.css'

const SHOWN_MS = 10_000
const PREVIEW = 60

export function MessageToast({ text, onClose }: { text: string; onClose: () => void }) {
  const { t: T } = useT()
  const M = T.messages
  useEffect(() => {
    const id = setTimeout(onClose, SHOWN_MS)
    return () => clearTimeout(id)
  }, [onClose])
  const preview = text.length > PREVIEW ? `${text.slice(0, PREVIEW).trimEnd()}…` : text
  return (
    <div className="msg-toast" role="status">
      <span className="msg-toast-icon">
        <Icon name="bell" size={22} width={2} />
      </span>
      <Link to="/messages" className="msg-toast-body" onClick={onClose} aria-label={M.toastOpen}>
        <b>{M.toastTitle}</b>
        <span>“{preview}”</span>
      </Link>
      <button type="button" className="msg-toast-close" aria-label={M.toastClose} onClick={onClose}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
