import { Link } from 'react-router'
import { useFeedback } from '../features/feedback/context.ts'
import { useT } from '../i18n/index.tsx'
import { useAuth } from '../lib/auth-context.tsx'
import { Logo } from './Header.tsx'
import { TELEGRAM_URL } from './social.ts'

const SOCIAL = [
  {
    name: 'Telegram',
    href: TELEGRAM_URL,
    d: 'M21 4 3 11l5.5 2L17 7.5 11 14.5V20l3-3.5 4 3z',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/movementor.uz',
    d: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm4 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5h.01',
  },
]

export function Footer({ full }: { full?: boolean }) {
  const { t: T } = useT()
  const { user } = useAuth()
  const feedback = useFeedback()
  if (!full)
    return (
      <footer className="foot">
        <span>{T.footer.note}</span>
        <Link to="/privacy">{T.footer.privacy}</Link>
        <Link to="/terms">{T.footer.terms}</Link>
        <Link to="/cookies">{T.footer.cookies}</Link>
      </footer>
    )
  return (
    <footer className="ft">
      <div className="ft-in">
        <div className="ft-about">
          <Logo />
          <p>{T.footer.about}</p>
        </div>
        <nav aria-label={T.footer.pages}>
          <h2>{T.footer.pages}</h2>
          <Link to="/">{T.nav.home}</Link>
          <Link to="/games">{T.nav.games}</Link>
          <Link to="/train">{T.nav.train}</Link>
          {user && <Link to="/messages">{T.nav.messages}</Link>}
          {feedback.canSend ? (
            <button type="button" onClick={feedback.open}>
              {T.footer.support}
            </button>
          ) : (
            <a href={SOCIAL[1].href} target="_blank" rel="noopener noreferrer">
              {T.footer.support}
            </a>
          )}
        </nav>
        <nav aria-label={T.footer.legal}>
          <h2>{T.footer.legal}</h2>
          <Link to="/privacy">{T.footer.privacy}</Link>
          <Link to="/terms">{T.footer.terms}</Link>
          <Link to="/cookies">{T.footer.cookies}</Link>
        </nav>
        <nav aria-label={T.footer.social}>
          <h2>{T.footer.social}</h2>
          {SOCIAL.map((s) => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={s.d} />
              </svg>
              {s.name}
            </a>
          ))}
        </nav>
        <p className="ft-note">{T.footer.note}</p>
      </div>
    </footer>
  )
}
