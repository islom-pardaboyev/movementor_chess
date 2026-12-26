import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Footer } from '../../components/Footer.tsx'
import { Header, Logo } from '../../components/Header.tsx'
import { LangSwitch } from '../../components/LangSwitch.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { ModeToggle } from '../appearance/ModeToggle.tsx'
import { useT } from '../../i18n/index.tsx'
import { useSeo } from '../seo/useSeo.ts'
import { LEGAL_KINDS, type LegalKind } from './types.ts'
import './legal.css'

function useActiveSection(count: number) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const update = () => {
      let current = 0
      for (let i = 0; i < count; i++)
        if ((document.getElementById(`lg-${i}`)?.getBoundingClientRect().top ?? Infinity) < 120) current = i
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) current = count - 1
      setActive(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [count])
  return active
}

export function LegalPage({ kind }: { kind: LegalKind }) {
  const { t: T } = useT()
  useSeo(kind)
  const { user, loading } = useAuth()
  const L = T.legal
  const doc = L[kind]
  const active = useActiveSection(doc.sections.length)
  return (
    <div className="page">
      {user || loading ? (
        <Header />
      ) : (
        <header className="lg-top">
          <Logo />
          <div>
            <ModeToggle className="icon-btn mode-btn" toLight={T.appearance.toLight} toDark={T.appearance.toDark} />
            <LangSwitch />
            <Link className="ed-btn ed-btn--secondary" to="/auth">
              {T.nav.signIn}
            </Link>
          </div>
        </header>
      )}
      <main className="lg">
        <nav className="lg-toc" aria-label={L.contents}>
          <b>{L.contents}</b>
          {doc.sections.map((s, i) => (
            <a key={s.h} href={`#lg-${i}`} aria-current={i === active ? 'location' : undefined}>
              {s.h}
            </a>
          ))}
        </nav>
        <div className="lg-doc">
          <nav className="lg-tabs" aria-label={T.footer.legal}>
            {LEGAL_KINDS.map((k) => (
              <Link key={k} to={`/${k}`} aria-current={k === kind ? 'page' : undefined}>
                {T.footer[k]}
              </Link>
            ))}
          </nav>
          <h1>{doc.title}</h1>
          <p className="muted">
            {L.updated}: {L.date}
          </p>
          <p className="lg-intro">{doc.intro}</p>
          {doc.sections.map((s, i) => (
            <section key={s.h} id={`lg-${i}`} aria-labelledby={`lg-h-${i}`}>
              <h2 id={`lg-h-${i}`}>{s.h}</h2>
              {s.p.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  )
}
