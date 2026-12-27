import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Footer } from '../../components/Footer.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { useSeo } from '../../features/seo/useSeo.ts'
import { wrappedShown } from '../../features/wrapped/config.ts'
import { useT } from '../../i18n/index.tsx'
import { useAuth, userLabel } from '../../lib/auth-context.tsx'
import { calm } from '../../motion/motion.ts'
import { useGamesList } from '../games/useGamesList.ts'
import { useStatuses } from '../games/useStatuses.ts'
import { Cards } from './Cards.tsx'
import { Hero } from './Hero.tsx'
import { HeroSkeleton } from './HomeSkeleton.tsx'
import { Recent } from './Recent.tsx'
import { YearCard } from './YearCard.tsx'
import { NameInput } from '../../features/name-search/NameInput.tsx'
import './HomeUser.css'

const noop = () => {}

export function HomeUser() {
  const { t: T } = useT()
  const t = T.ui.home
  const nav = useNavigate()
  const { user } = useAuth()
  useSeo('home')
  const { name, setName, me, status, games } = useGamesList(noop)
  const statuses = useStatuses(games, me)
  const [hour] = useState(() => new Date().getHours())
  const greeting = hour < 5 ? t.night : hour < 12 ? t.morning : hour < 18 ? t.afternoon : t.evening
  const open = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (n && n.toLowerCase() === me.toLowerCase()) return void nav('/games')
    nav('/games', { state: n ? { user: n } : undefined })
  }
  const [picked, setPicked] = useState<string | null>(null)
  const shown = games.find((g) => g.id === picked) ?? games[0]
  const select = (id: string) => {
    setPicked(id)
    document.querySelector('.hu-hero')?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })
  }

  return (
    <div className="page">
      <Header />
      <main className="hu">
        <div className="hu-head rise">
          <div>
            <h1>{greeting(userLabel(user!).split(' ')[0]!)}</h1>
            <p className="muted">{t.sub}</p>
          </div>
          <form className="hu-form" onSubmit={open}>
            <label className="sr-only" htmlFor="hu-user">
              {t.userLabel}
            </label>
            <div className="hu-input">
              <Icon name="user" size={18} width={2} />
              <NameInput
                id="hu-user"
                value={name}
                placeholder={t.placeholder}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                onValue={setName}
              />
            </div>
            <button type="submit" className="ed-btn ed-btn--secondary">
              {t.openGames}
            </button>
          </form>
        </div>

        {shown ? (
          <Hero key={shown.id} game={shown} me={me} status={statuses[shown.id]} latest={shown.id === games[0]!.id} />
        ) : status === 'loading' ? (
          <HeroSkeleton label={T.games.loading} />
        ) : (
          <p className="card hu-empty muted">{t.noGames}</p>
        )}

        <Cards games={games} me={me} statuses={statuses} />
        {(shown || wrappedShown()) && (
          <div className="hu-row">
            {shown && <Recent games={games} me={me} statuses={statuses} selected={shown.id} onSelect={select} />}
            {wrappedShown() && <YearCard />}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
