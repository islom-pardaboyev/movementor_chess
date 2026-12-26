import { useT } from '../../i18n/index.tsx'
import { MODELS } from '../../lib/settings.ts'
import type { ModelId } from '../../lib/types.ts'
import type { EngineChoice } from './types.ts'

export function EngineField({ model, fullOk, choose, offHint }: EngineChoice & { offHint?: string }) {
  const { t: T } = useT()
  const t = T.ui.setup
  return (
    <div className="dr-field">
      <span>{t.model}</span>
      <div className="dr-seg" role="group" aria-label={t.model}>
        {([null, 'lite', 'full'] as (ModelId | null)[]).map((m) => (
          <button
            key={m ?? 'none'}
            type="button"
            className={model === m ? 'on' : ''}
            aria-pressed={model === m}
            disabled={m === 'full' && fullOk === false}
            onClick={() => choose(m)}
          >
            {m === null ? t.engineOff : m === 'lite' ? 'Lite' : 'Full'}
          </button>
        ))}
      </div>
      <small className="muted">
        {fullOk === false
          ? `Full: ${t.fullMissing}`
          : model === null
            ? offHint
            : model === 'full'
              ? t.download(MODELS.full.mb)
              : t.lite}
      </small>
    </div>
  )
}
