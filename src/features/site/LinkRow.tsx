import { MAIN_THEME } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'

export function LinkRow({ label, you }: { label: string; you: string }) {
  return (
    <div className="sys-art sys-linkart" role="img" aria-label={label}>
      <div className="sys-link">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i}>
            {(i === 0 || i === 7) && (
              <Piece type="k" color={i ? 'b' : 'w'} set={MAIN_THEME.set} finish={MAIN_THEME.finish} />
            )}
          </i>
        ))}
        <span className="sys-packet" />
      </div>
      <p>
        <span>{you}</span>
        <span>MoveMentor</span>
      </p>
    </div>
  )
}
