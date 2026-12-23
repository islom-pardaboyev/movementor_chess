import { Link } from 'react-router'
import { LangSwitch } from '../../components/LangSwitch.tsx'
import { Logo } from '../../components/Header.tsx'
import { useT } from '../../i18n/index.tsx'
import { ModeToggle } from '../appearance/ModeToggle.tsx'

export function LandingTop() {
  const { t: T } = useT()
  const t = T.landing
  const links = [
    ['#how', t.navHow],
    ['#marks', t.navMarks],
    ['#try', t.navTry],
    ['#compare', t.navCmp],
  ] as const
  return (
    <header className="lp-w lp-top">
      <Logo />
      <nav aria-label={T.nav.menu}>
        {links.map(([href, label]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      <div className="lp-tools">
        <ModeToggle
          className="btn btn-s lp-icon mode-btn"
          toLight={T.appearance.toLight}
          toDark={T.appearance.toDark}
        />
        <LangSwitch />
        <Link className="btn btn-s" to="/auth">
          {T.nav.signIn}
        </Link>
      </div>
    </header>
  )
}
