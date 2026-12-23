import { useT } from '../../i18n/index.tsx'
import { useModal } from './useModal.ts'

export function SignOutDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  const { t: T } = useT()
  const t = T.ui.account
  const ref = useModal()

  return (
    <dialog
      ref={ref}
      className="modal ac-modal"
      aria-labelledby="ac-out"
      onClose={() => {
        if (!ref.current?.open) onClose()
      }}
    >
      <h2 id="ac-out">{t.signOutAsk}</h2>
      <p className="muted">{t.signOutAbout}</p>
      <div className="ac-actions">
        <button type="button" className="ed-btn ed-btn--secondary" onClick={onClose}>
          {t.stay}
        </button>
        <button type="button" className="ed-btn ed-btn--primary" onClick={onConfirm}>
          {t.signOut}
        </button>
      </div>
    </dialog>
  )
}
