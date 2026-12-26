import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Goal } from '../../../shared/drills/types.ts'
import { Board } from '../../components/Board.tsx'
import { Footer } from '../../components/Footer.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { useSeo } from '../../features/seo/useSeo.ts'
import { useT } from '../../i18n/index.tsx'
import { useTheme } from '../../lib/theme.ts'
import './drills-hub.css'
import './drills-play.css'

export function Shell({ children, board }: { children: ReactNode; board?: boolean }) {
  useSeo('train', { noindex: true })
  return (
    <div className="page">
      <Header />
      <main className={board ? 'dr dr-full' : 'dr'}>{children}</main>
      {!board && <Footer />}
    </div>
  )
}

export function MiniBoard({ fen, className }: { fen: string; className?: string }) {
  const theme = useTheme()
  return (
    <div className={`dr-mini${className ? ` ${className}` : ''}`} aria-hidden="true">
      <Board theme={theme} fen={fen} flipped={fen.split(' ')[1] === 'b'} mini label="" />
    </div>
  )
}

export function Back({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="dr-back">
      <Icon name="back" size={16} width={2.6} />
      {label}
    </Link>
  )
}

export function LabTabs({ active }: { active: 'board' | 'custom' }) {
  const { t: T } = useT()
  const t = T.ui.drills
  return (
    <nav className="dr-seg dr-labtabs" aria-label={t.board.title}>
      <Link to="/train/board" className={active === 'board' ? 'on' : ''} aria-current={active === 'board' || undefined}>
        {t.board.title}
      </Link>
      <Link
        to="/train/custom"
        className={active === 'custom' ? 'on' : ''}
        aria-current={active === 'custom' || undefined}
      >
        {t.customTitle}
      </Link>
    </nav>
  )
}

export function GoalTag({ goal }: { goal: Goal }) {
  const { t: T } = useT()
  return <span className={`dr-tag ${goal}`}>{T.ui.drills.goals[goal]}</span>
}

interface SegProps<V extends string> {
  value: V
  options: readonly (readonly [V, ReactNode])[]
  onChange: (value: V) => void
  label: string
  disabled?: boolean
}

export function Segment<V extends string>({ value, options, onChange, label, disabled }: SegProps<V>) {
  return (
    <div className="dr-seg" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          className={id === value ? 'on' : ''}
          aria-pressed={id === value}
          disabled={disabled}
          onClick={() => onChange(id)}
        >
          {text}
        </button>
      ))}
    </div>
  )
}
