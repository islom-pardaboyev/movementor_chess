import { useState } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { SegSelect } from '../../components/SegSelect.tsx'
import { Switch } from '../../components/Switch.tsx'
import { setAppearance, useAppearanceChoice } from '../../features/appearance/store.ts'
import { useT } from '../../i18n/index.tsx'
import { LANG_SHORT } from '../../i18n/urls.ts'
import { DEPTHS, loadPrefs, savePrefs, type Prefs } from '../../lib/settings.ts'
import { setBoardOption, setTheme, useBoardOptions, useTheme } from '../../lib/theme.ts'
import { Seg } from '../../motion/Seg.tsx'
import { BOARDS } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'
import type { PieceType } from '../../pieces/catalog.ts'

const LANGS = ['uz', 'en', 'ru'] as const
const MODE_ICON = { light: 'sun', dark: 'moon', system: 'monitor' } as const
const PICKS = ['etyud', 'green', 'walnut', 'blue']
const PREVIEW: Record<string, string> = { a4: 'bk', c4: 'br', b3: 'bp', c2: 'wn', d2: 'wp', b1: 'wr', d1: 'wk' }

interface Props {
  onSaved: () => void
}

export function LookCard({ onSaved }: Props) {
  const { t: T, lang, setLang } = useT()
  const t = T.ui.account
  const choice = useAppearanceChoice()
  const theme = useTheme()
  const boards = PICKS.includes(theme.board) ? PICKS : [...PICKS, theme.board]

  return (
    <section id="ac-look" tabIndex={-1} className="card ac-card" aria-labelledby="ac-look-title">
      <h2 id="ac-look-title" className="ac-gap">
        {t.look}
      </h2>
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
              style={{ '--l': BOARDS[id]!.light, '--d': BOARDS[id]!.dark } as React.CSSProperties}
            >
              <i aria-hidden="true" />
              {t.boardNames[id as keyof typeof t.boardNames] ?? T.theme.boards[id] ?? id}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export function GameCard({ onSaved }: Props) {
  const { t: T } = useT()
  const t = T.ui.account
  const theme = useTheme()
  const opts = useBoardOptions()
  const colors = BOARDS[theme.board]!

  return (
    <section className="card ac-card" aria-labelledby="ac-game">
      <h2 id="ac-game" className="ac-gap">
        {t.game}
      </h2>
      {(['sound', 'coords', 'last'] as const).map((k) => (
        <div key={k} className="ac-row nowrap">
          <div className="ac-row-t">
            <b>{t.options[k][0]}</b>
            <span>{t.options[k][1]}</span>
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
      <div className="ac-preview" role="img" aria-label={t.preview}>
        {[4, 3, 2, 1].flatMap((r) =>
          [...'abcd'].map((file, f) => {
            const sq = file + r
            const light = (f + r) % 2 === 0
            const mark = opts.last && (sq === 'c2' || sq === 'b4')
            const piece = PREVIEW[sq]
            return (
              <span
                key={sq}
                style={{
                  background: mark ? (light ? colors.lastLight : colors.lastDark) : light ? colors.light : colors.dark,
                  color: light ? colors.dark : colors.light,
                }}
              >
                {piece && (
                  <Piece
                    type={piece[1] as PieceType}
                    color={piece[0] as 'w' | 'b'}
                    set={theme.set}
                    finish={theme.finish}
                  />
                )}
                {opts.coords && f === 0 && <em className="rank">{r}</em>}
                {opts.coords && r === 1 && <em className="file">{file}</em>}
              </span>
            )
          }),
        )}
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
