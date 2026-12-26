import { useEffect, useState } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { Switch } from '../../components/Switch.tsx'
import { useT } from '../../i18n/index.tsx'
import { DEPTHS, MODELS } from '../../lib/settings.ts'
import type { ModelId, Prefs } from '../../lib/types.ts'
import { formatEta } from './format.ts'

export const PRESETS: { key: 'quick' | 'balanced' | 'deep'; prefs: Prefs }[] = [
  { key: 'quick', prefs: { model: 'lite', depth: 10 } },
  { key: 'balanced', prefs: { model: 'lite', depth: 14 } },
  { key: 'deep', prefs: { model: 'full', depth: 18 } },
]
const FIND_FROM = [8, 12, 16, 19]
const BARS = [2, 3, 5]
function useSaved(model: ModelId) {
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    let live = true
    void globalThis.caches
      ?.match(MODELS[model].wasm)
      .then((hit) => live && setSaved(!!hit))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [model])
  return saved
}

interface Props {
  chosen: Prefs
  fullOk: boolean | null
  eta: number
  times: number[]
  remember: boolean
  onChange: (p: Partial<Prefs>) => void
  onRemember: (on: boolean) => void
  onStart: () => void
}

export function SetupForm({ chosen, fullOk, eta, times, remember, onChange, onRemember, onStart }: Props) {
  const { t: T } = useT()
  const t = T.ui.setup
  const { model, depth } = chosen
  const min = DEPTHS[0]!
  const max = DEPTHS[DEPTHS.length - 1]!
  const pct = (depth - min) / (max - min)
  const saved = { lite: useSaved('lite'), full: useSaved('full') }
  const available = (m: ModelId) => (m === 'full' && fullOk === false ? 'lite' : m)
  const [open] = useState(() => !PRESETS.some((p) => p.prefs.model === model && p.prefs.depth === depth))
  const off = fullOk === false

  const preset = PRESETS.some((p) => available(p.prefs.model) === model && p.prefs.depth === depth)

  return (
    <div className="su-form">
      <div className="su-head">
        <h1>{t.title}</h1>
        <p>{t.lead}</p>
      </div>
      <div className="su-presets" role="group" aria-label={t.presetsLabel}>
        {PRESETS.map((p, i) => {
          const m = available(p.prefs.model)
          return (
            <button
              key={p.key}
              type="button"
              aria-pressed={model === m && depth === p.prefs.depth}
              onClick={() => onChange({ model: m, depth: p.prefs.depth })}
            >
              <span className="su-ptext">
                <b>{t.presets[p.key]}</b>
                <span>{t.presetText[p.key]}</span>
              </span>
              <span className="su-bars" aria-hidden="true">
                {[8, 13, 18, 23, 28].map((h, k) => (
                  <i key={h} className={k < BARS[i]! ? 'on' : undefined} style={{ height: h }} />
                ))}
              </span>
              <span className="su-ptime num">≈ {formatEta(times[i]!)}</span>
            </button>
          )
        })}
      </div>

      <details className="su-more" open={open}>
        <summary>
          {t.advanced}
          <Icon name="next" size={18} width={2.4} />
        </summary>
        <div className="card su-adv">
          <div className="su-field">
            <div className="su-label">
              <label htmlFor="su-depth">{t.depth}</label>
              <b className="num">{depth}</b>
            </div>
            <input
              id="su-depth"
              className="su-range"
              type="range"
              min={min}
              max={max}
              step={2}
              value={depth}
              style={{ '--fill': `${pct * 100}%` } as React.CSSProperties}
              onChange={(e) => onChange({ depth: +e.target.value })}
            />
            <p>{t.note}</p>
          </div>

          <div className="su-field" role="group" aria-labelledby="su-model">
            <div className="su-label" id="su-model">
              {t.model}
            </div>
            <div className="su-engines">
              {(['lite', 'full'] as ModelId[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={model === m}
                  disabled={m === 'full' && off}
                  onClick={() => onChange({ model: m })}
                >
                  {m === 'lite' ? 'Lite' : 'Full'}
                </button>
              ))}
            </div>
            <p>{model === 'full' ? t.full : t.lite}</p>
            {off ? (
              <p>Full: {t.fullMissing}</p>
            ) : (
              <p className={saved[model] ? 'su-ok-text' : undefined}>
                {saved[model] ? t.onDevice(MODELS[model].mb) : t.download(MODELS[model].mb)}
              </p>
            )}
            <p>{t.local}</p>
          </div>

          <div className="su-field">
            <div className="su-label">{t.findsTitle}</div>
            <ul className="su-finds">
              {t.finds.map((text, i) => {
                const ok = depth >= FIND_FROM[i]!
                return (
                  <li key={text} className={ok ? 'ok' : ''}>
                    <span className="su-ck">
                      <Icon name={ok ? 'check' : 'close'} size={13} width={3.5} />
                    </span>
                    <span>{text}</span>
                    <small className="num">{t.from(FIND_FROM[i]!)}</small>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </details>

      <div className="su-under">
        <button type="button" className="ed-btn ed-btn--primary ed-btn--lg su-start" onClick={onStart}>
          {t.start}
        </button>
        <label className="su-remember">
          <Switch on={remember} label={t.remember} onChange={onRemember} />
          {t.remember}
        </label>
      </div>
      {!preset && (
        <p className="su-eta num">
          {t.time}: ≈ {formatEta(eta)}
        </p>
      )}
    </div>
  )
}
