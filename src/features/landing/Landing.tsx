import { useRef } from 'react'
import { useNavigate } from 'react-router'
import { Footer } from '../../components/Footer.tsx'
import { Drill } from './Drill.tsx'
import { Hero } from './Hero.tsx'
import { LandingTop } from './LandingTop.tsx'
import { rememberName } from './pending.ts'
import { ReviewStory } from './ReviewStory.tsx'
import { Compare, Final, Grades, How } from './Sections.tsx'
import { useReveal } from './useReveal.ts'
import './landing-hero.css'
import './landing-motion.css'
import './landing-review.css'
import './landing-sections.css'
import './landing-responsive.css'

export function Landing() {
  const nav = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  return (
    <div className="lp" ref={root}>
      <LandingTop />
      <main>
        <Hero
          onOpenGames={(name) => {
            rememberName(name)
            nav('/games')
          }}
        />
        <How />
        <ReviewStory />
        <Grades />
        <Drill />
        <Compare />
        <Final />
      </main>
      <Footer />
    </div>
  )
}
