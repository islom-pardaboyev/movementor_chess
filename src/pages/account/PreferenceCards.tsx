import { useState } from 'react'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import { SegSelect } from '../../components/SegSelect.tsx'
import { Switch } from '../../components/Switch.tsx'
import { setAppearance, useAppearanceChoice } from '../../features/appearance/store.ts'
import { useT } from '../../i18n/index.tsx'
import { LANG_SHORT } from '../../i18n/urls.ts'
import { DEPTHS, loadPrefs, savePrefs, type Prefs } from '../../lib/settings.ts'
import { setBoardOption, setTheme, useBoardOptions, useTheme } from '../../lib/theme.ts'
import { Seg } from '../../motion/Seg.tsx'
import { BOARDS, SET_IDS, darkSquare, randomTheme } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'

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

  return (
    <section id="ac-look" className="card ac-card ac-look" aria-labelledby="ac-look-title">
      <h2 id="ac-look-title" className="sr-only">
        {t.look}
      </h2>
      <div className="ac-look-cols">
        <div className="ac-look-board">
          <Board
            fen={PREVIEW}
            last={PREVIEW_LAST}
            theme={theme}
            coords={opts.coords}
            showLast={opts.last}
            label={t.preview}
          />
          <div className="ac-shuffle">
            <button
              type="button"
              className="ed-btn ed-btn--secondary"
              onClick={() => {
                setTheme(randomTheme(theme))
                onSaved()
              }}
            >
              <Icon name="shuffle" />
              {T.ui.review.surprise}
            </button>
            <span className="muted" aria-live="polite">
              {t.boardNames[theme.board as keyof typeof t.boardNames] ?? T.theme.boards[theme.board]},{' '}
              {T.theme.sets[theme.set]}
            </span>
          </div>
          {(['coords', 'last', 'sound'] as const).map((k) => (
            <div key={k} className="ac-row nowrap">
              <div className="ac-row-t">
                <b>{t.options[k][0]}</b>
              </div>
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
        <div className="ac-look-rows">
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
          <div className="ac-row">
            <div className="ac-row-t">
              <b>{T.appearance.label}</b>
              <span>{t.themeAbout}</span>
            </div>
            <Seg className="ac-modes" role="group" aria-label={T.appearance.label}>
              {(['light', 'dark', 'system'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={m === choice ? 'on' : ''}
                  aria-pressed={m === choice}
                  onClick={(e) => {
                    const box = e.currentTarget.getBoundingClientRect()
                    setAppearance(m, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
                    onSaved()
                  }}
                >
                  <Icon name={MODE_ICON[m]} size={17} width={2} />
                  {t.themes[m]}
                </button>
              ))}
            </Seg>
          </div>
          <div className="ac-row">
            <div className="ac-row-t">
              <b>{t.board}</b>
            </div>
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
          <div className="ac-row">
            <div className="ac-row-t">
              <b>{T.theme.tabs.set}</b>
            </div>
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

  return (
    <section className="card ac-card" aria-labelledby="ac-analysis">
      <h2 id="ac-analysis">{t.analysis}</h2>
      <p className="ac-sub ac-gap">{t.analysisSub}</p>
      <div className="ac-row">
        <div className="ac-row-t">
          <b>{t.engine}</b>
          <span>{t.engineHint[prefs.model]}</span>
        </div>
        <Seg role="group" aria-label={t.engine}>
          {(['lite', 'full'] as const).map((m) => (
            <button
              key={m}
              type="button"
              className={prefs.model === m ? 'on' : ''}
              aria-pressed={prefs.model === m}
              onClick={() => analysis({ ...prefs, model: m })}
            >
              {m === 'lite' ? 'Lite' : 'Full'}
            </button>
          ))}
        </Seg>
      </div>
      <div className="ac-row">
        <div className="ac-row-t">
          <b>{t.depth}</b>
          <span>{t.depthAbout}</span>
        </div>
        <SegSelect
          className="num"
          label={t.depth}
          value={prefs.depth}
          options={DEPTHS.map((d) => [d, String(d)] as const)}
          onChange={(depth) => analysis({ ...prefs, depth })}
        />
      </div>
    </section>
  )
}
