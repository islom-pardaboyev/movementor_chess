import { MAIN_THEME } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'
import { CopyPromptButton } from './CopyPromptButton.tsx'

export function DrillEmpty({ onError }: { onError: (message: string) => void }) {
  return (
    <section className="adm-card adm-dr-empty">
      <div className="adm-dr-art" aria-hidden="true">
        <span>
          <Piece type="r" color="w" set={MAIN_THEME.set} finish={MAIN_THEME.finish} />
        </span>
        <span />
        <span>
          <Piece type="k" color="b" set={MAIN_THEME.set} finish={MAIN_THEME.finish} />
        </span>
      </div>
      <h2>No drills yet</h2>
      <p className="adm-muted">Paste a JSON list to add the first ones.</p>
      <CopyPromptButton onError={onError} />
    </section>
  )
}
