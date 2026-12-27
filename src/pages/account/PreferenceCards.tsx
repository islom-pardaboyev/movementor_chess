import { useState } from 'react'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import { Switch } from '../../components/Switch.tsx'
import { setAppearance, useAppearanceChoice } from '../../features/appearance/store.ts'
import { useT } from '../../i18n/index.tsx'
import { LANG_SHORT } from '../../i18n/urls.ts'
import { DEPTHS, loadPrefs, savePrefs, type Prefs } from '../../lib/settings.ts'
import { setBoardOption, setTheme, useBoardOptions, useTheme } from '../../lib/theme.ts'
import { Seg } from '../../motion/Seg.tsx'
import { BOARDS, SET_IDS, darkSquare, randomTheme } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'
import { Section } from './Section.tsx'

const LANGS = ['uz', 'en', 'ru'] as const
const MODE_ICON = { light: 'sun', dark: 'moon', system: 'monitor' } as const
const PICKS = [
  'lojuvard',
  'etyud',
  'green',
  'walnut',
  'blue',
  'grafit',
  'tun',
  'ganch',
  'parket',
  'zumrad',
  'siyoh',
  'gazeta',
]
const PREVIEW = 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7'
const PREVIEW_LAST: [string, string] = ['e8', 'g8']

interface Props {
  onSaved: () => void
}

export function LookCard({ onSaved }: Props) {
  const { t: T, lang, setLang } = useT()
  const t = T.ui.account
  const choice = useAppearanceChoice()
  const theme = useTheme()
  const opts = useBoardOptions()
  const boards = PICKS.includes(theme.board) ? PICKS : [...PICKS, theme.board]

  const boardName = t.boardNames[theme.board as keyof typeof t.boardNames] ?? T.theme.boards[theme.board]

  return (
    <section id="ac-look" className="ac-look" aria-labelledby="ac-look-title">
      <h2 id="ac-look-title" className="sr-only">
        {t.look}
      </h2>
      <div className="card ac-card ac-look-board">
        <Board
          fen={PREVIEW}
          last={PREVIEW_LAST}
          theme={theme}
          coords={opts.coords}
          showLast={opts.last}
          label={t.preview}
        />
        <div className="ac-shuffle">
          <div aria-live="polite">
            <b>{boardName}</b>
            <span>{T.theme.sets[theme.set]}</span>
          </div>
          <button
            type="button"
            className="ed-btn ed-btn--secondary"
            onClick={() => {
              setTheme(randomTheme(theme))
              onSaved()
            }}
          >
            <Icon name="shuffle" size={18} />
            {T.ui.review.surprise}
          </button>
        </div>
        {(['coords', 'last', 'sound'] as const).map((k) => (
          <div key={k} className="ac-row nowrap">
            <b>{t.options[k][0]}</b>
            <Switch
              on={opts[k]}
              label={t.options[k][0]!}
              onChange={(v) => {
                setBoardOption(k, v)
                onSaved()
              }}
            />
          </div>
        ))}
      </div>
      <div className="ac-stack">
        <div className="card ac-card">
          <h3>{t.interfaceTitle}</h3>
          <div className="ac-modes" role="group" aria-label={T.appearance.label}>
            {(['dark', 'light', 'system'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className="ac-opt"
                aria-pressed={m === choice}
                onClick={(e) => {
                  const box = e.currentTarget.getBoundingClientRect()
                  setAppearance(m, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
                  onSaved()
                }}
              >
                <span className="ac-mini" aria-hidden="true">
                  <i data-theme={m === 'light' ? 'light' : 'dark'} />
                  {m === 'system' && <i data-theme="light" />}
                </span>
                <span className="ac-mode-name">
                  <Icon name={MODE_ICON[m]} size={17} width={2} />
                  {t.themes[m]}
                </span>
              </button>
            ))}
          </div>
          <div className="ac-row">
            <div className="ac-row-t">
              <b>{t.prefLang}</b>
              <span>{t.prefLangAbout}</span>
            </div>
            <Seg role="group" aria-label={t.prefLang}>
              {LANGS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={id === lang ? 'on' : ''}
                  aria-pressed={id === lang}
                  onClick={() => {
                    setLang(id)
                    onSaved()
                  }}
                >
                  {LANG_SHORT[id]}
                </button>
              ))}
            </Seg>
          </div>
        </div>
        <div className="card ac-card">
          <h3>{t.board}</h3>
          <div className="ac-swatches" role="group" aria-label={t.board}>
            {boards.map((id) => (
              <button
                key={id}
                type="button"
                className="ac-swatch"
                aria-pressed={theme.board === id}
                onClick={() => {
                  setTheme({ board: id })
                  onSaved()
                }}
                style={
                  {
                    '--l': BOARDS[id]!.light,
                    '--d': BOARDS[id]!.dark,
                    '--art': BOARDS[id]!.art ?? 'none',
                  } as React.CSSProperties
                }
              >
                <i aria-hidden="true" />
                {t.boardNames[id as keyof typeof t.boardNames] ?? T.theme.boards[id] ?? id}
              </button>
            ))}
          </div>
        </div>
        <div className="card ac-card">
          <h3>{T.theme.tabs.set}</h3>
          <div
            className="ac-sets"
            role="group"
            aria-label={T.theme.tabs.set}
            style={{ '--d': darkSquare(BOARDS[theme.board]!) } as React.CSSProperties}
          >
            {SET_IDS.map((id) => (
              <button
                key={id}
                type="button"
                className="ac-swatch"
                aria-pressed={theme.set === id}
                onClick={() => {
                  setTheme({ set: id })
                  onSaved()
                }}
              >
                <span aria-hidden="true">
                  <Piece type="n" color="w" set={id} finish={theme.finish} />
                </span>
                {T.theme.sets[id] ?? id}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function AnalysisCard({ onSaved }: Props) {
  const { t: T } = useT()
  const t = T.ui.account
  const [prefs, setPrefs] = useState(loadPrefs)
  const analysis = (p: Prefs) => {
    setPrefs(p)
    savePrefs(p)
    onSaved()
  }

  const depth = DEPTHS.indexOf(prefs.depth)

  return (
    <Section id="ac-analysis" title={t.analysis} about={t.analysisSub}>
      <b className="ac-label" id="ac-engine">
        {t.engine}
      </b>
      <div className="ac-engines" role="group" aria-labelledby="ac-engine">
        {(['lite', 'full'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className="ac-opt"
            aria-pressed={prefs.model === m}
            onClick={() => analysis({ ...prefs, model: m })}
          >
            <b className="h">{m === 'lite' ? 'Lite' : 'Full'}</b>
            <span>{t.engineHint[m]}</span>
            {prefs.model === m && (
              <span className="ac-tick" aria-hidden="true">
                <Icon name="check" size={14} width={3} />
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="ac-row nowrap">
        <label className="ac-row-t" htmlFor="ac-depth">
          <b>{t.depth}</b>
          <span>{t.depthAbout}</span>
        </label>
        <output className="ac-depth h num">{prefs.depth}</output>
      </div>
      <input
        id="ac-depth"
        className="ac-range"
        type="range"
        min={0}
        max={DEPTHS.length - 1}
        value={depth}
        aria-valuetext={String(prefs.depth)}
        style={{ '--fill-to': `${(depth / (DEPTHS.length - 1)) * 100}%` } as React.CSSProperties}
        onChange={(e) => analysis({ ...prefs, depth: DEPTHS[Number(e.target.value)]! })}
      />
      <div className="ac-ticks num" aria-hidden="true">
        {DEPTHS.map((d) => (
          <span key={d} className={d === prefs.depth ? 'on' : undefined}>
            {d}
          </span>
        ))}
      </div>
    </Section>
  )
}
