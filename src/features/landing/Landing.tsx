import { useNavigate } from 'react-router'
import { Footer } from '../../components/Footer.tsx'
import { usePinnedAppearance } from '../appearance/store.ts'
import { wrappedShown } from '../wrapped/config.ts'
import { Drill } from './Drill.tsx'
import { Hero } from './Hero.tsx'
import { LandingTop } from './LandingTop.tsx'
import { rememberName } from './pending.ts'
import { ReviewStory } from './ReviewStory.tsx'
import { Compare, Final, Grades, How } from './Sections.tsx'
import { WrappedBand, WrappedStrip } from './WrappedPromo.tsx'
import './landing.css'
import './landing-sections.css'
import './landing-responsive.css'

export function Landing() {
  const nav = useNavigate()
  const wrapped = wrappedShown()
  usePinnedAppearance('dark')
  return (
    <div className="lp">
      <main>
        <div className="lp-night" data-theme="dark">
          {wrapped && <WrappedStrip />}
          <LandingTop />
          <Hero
            onOpenGames={(name) => {
              rememberName(name)
              nav('/games')
            }}
          />
        </div>
        <How />
        <ReviewStory />
        {wrapped && <WrappedBand />}
        <Grades />
        <Drill />
        <Compare />
        <Final />
      </main>
      <Footer full />
    </div>
  )
}
