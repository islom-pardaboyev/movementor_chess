import { Header } from '../components/Header.tsx'
import { Landing } from '../features/landing/Landing.tsx'
import { useSeo } from '../features/seo/useSeo.ts'
import { useAuth } from '../lib/auth-context.tsx'
import { OWNER } from '../lib/sync.ts'
import { HomeUser } from './home/HomeUser.tsx'
import './home/HomeUser.css'
import { HeroSkeleton } from './home/HomeSkeleton.tsx'

export function Home() {
  const { user, loading } = useAuth()
  if (loading && localStorage.getItem(OWNER))
    return (
      <div className="page" aria-busy="true">
        <Header />
        <main className="hu" aria-hidden="true">
          <div className="skel" style={{ height: 68, maxWidth: 420 }} />
          <HeroSkeleton label="" />
        </main>
      </div>
    )
  return user ? <HomeUser /> : <HomeGuest />
}

function HomeGuest() {
  useSeo('home')
  return <Landing />
}
