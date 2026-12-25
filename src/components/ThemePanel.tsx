import { growFromPress } from '../motion/motion.ts'
import { Seg } from '../motion/Seg.tsx'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useT } from '../i18n/index.tsx'
import { setBoardOption, setTheme, useBoardOptions, useTheme } from '../lib/theme.ts'
import {
  BOARDS,
  BOARD_IDS,
  FINISH_IDS,
  PRESETS,
  SET_IDS,
  darkSquare,
  randomTheme,
  type Theme,
} from '../pieces/catalog.ts'
import { Piece } from '../pieces/Piece.tsx'
import { Icon } from './Icons.tsx'
import './ThemePanel.css'

type Tab = 'board' | 'presets' | 'set' | 'finish'
const TABS: Tab[] = ['board', 'presets', 'set', 'finish']
const OPTIONS = ['coords', 'last', 'badges', 'sound'] as const

function Swatch({ theme }: { theme: Theme }) {
  const b = BOARDS[theme.board]!
  return (
    <span className="swatch" aria-hidden="true">
      <span style={{ background: b.light }}>
        <Piece type="n" color="b" set={theme.set} finish={theme.finish} />
      </span>
      <span style={{ background: darkSquare(b) }}>
        <Piece type="n" color="w" set={theme.set} finish={theme.finish} />
      </span>
    </span>
  )
}

export function ThemePanel({ onClose }: { onClose: () => void }) {
  const { t } = useT()
  const T = t.theme
  const cur = useTheme()
  const opts = useBoardOptions()
  const [moved, setMoved] = useState<string[]>([])
  const [tab, setTab] = useState<Tab>('board')
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    d?.showModal()
    if (d) growFromPress(d)
    return () => d?.close()
  }, [])

  const card = (key: string, on: boolean, theme: Theme, name: string, about?: string, main?: boolean): ReactNode => (
    <button key={key} type="button" className="tcard" aria-pressed={on} onClick={() => setTheme(theme)}>
      <Swatch theme={theme} />
      <b>
        {name}
        {main ? <i className="main-tag">{T.main}</i> : null}
      </b>
      {about && <small>{about}</small>}
    </button>
  )

  return (
    <dialog
      ref={ref}
      className="modal theme-modal"
      aria-labelledby="theme-title"
      onClose={() => {
        if (!ref.current?.open) onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="modal-head">
        <div>
          <h2 id="theme-title">{T.title}</h2>
          <p className="muted">{t.ui.review.themeNote}</p>
        </div>
        <button type="button" className="icon-btn" aria-label={T.close} onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      <div className="tsurprise">
        <Swatch theme={cur} />
        <p className="muted" aria-live="polite">
          {[T.boards[cur.board], T.sets[cur.set], T.finishes[cur.finish]].join(' · ')}
        </p>
        <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setTheme(randomTheme(cur))}>
          <Icon name="shuffle" />
          {t.ui.review.surprise}
        </button>
      </div>
      <Seg className="theme-tabs">
        {TABS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={tab === k}
            className={tab === k ? 'on' : ''}
            onClick={() => setTab(k)}
          >
            {T.tabs[k]}
          </button>
        ))}
      </Seg>
      <div className="tgrid">
        {tab === 'presets' &&
          PRESETS.map((p, i) => {
            const [n, a] = T.presets[p.key] ?? [p.key, '']
            const on = p.theme.board === cur.board && p.theme.set === cur.set && p.theme.finish === cur.finish
            return card(p.key, on, p.theme, n, a, i === 0)
          })}
        {tab === 'board' &&
          BOARD_IDS.map((id) => card(id, cur.board === id, { ...cur, board: id }, T.boards[id] ?? id))}
        {tab === 'set' && SET_IDS.map((id) => card(id, cur.set === id, { ...cur, set: id }, T.sets[id] ?? id))}
        {tab === 'finish' &&
          FINISH_IDS.map((id) => card(id, cur.finish === id, { ...cur, finish: id }, T.finishes[id] ?? id))}
      </div>
      <div className="topts">
        {OPTIONS.map((k) => (
          <button
            key={k}
            type="button"
            role="switch"
            aria-checked={opts[k]}
            data-moved={moved.includes(k) || undefined}
            className="topt"
            onClick={() => {
              setMoved((m) => [...m, k])
              setBoardOption(k, !opts[k])
            }}
          >
            <span className="track" aria-hidden="true" />
            {t.ui.review.options[k]}
          </button>
        ))}
      </div>
      <p className="tcredit">{t.ui.review.credit}</p>
    </dialog>
  )
}
