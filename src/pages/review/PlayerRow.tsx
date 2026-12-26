import { Avatar } from '../../components/Avatar.tsx'
import { flagEmoji } from '../../lib/profile.ts'
import { Piece } from '../../pieces/Piece.tsx'
import type { PieceType } from '../../pieces/catalog.ts'
import type { PlayerProps } from './types.ts'

export function PlayerRow({ name, c, mat, theme, profile, rating, accuracy, best, mine }: PlayerProps) {
  const caps: PieceType[] = c === 'w' ? mat.byWhite : mat.byBlack
  const lead = c === 'w' ? mat.diff : -mat.diff
  return (
    <div className={`rv-player${best ? ' best' : ''}`}>
      {profile?.avatar ? (
        <Avatar p={profile} size={36} />
      ) : (
        <span className={`rv-letter h ${c}`} aria-hidden="true">
          {name[0]?.toUpperCase()}
        </span>
      )}
      <span className={`sidesq ${c}`} aria-hidden="true" />
      <b>{name}</b>
      {rating !== undefined && <span className="num muted">{rating}</span>}
      {profile?.country && <span title={profile.country}>{flagEmoji(profile.country)}</span>}
      <span className="rv-caps" aria-hidden="true">
        {caps.map((p, i) => (
          <span key={i}>
            <Piece type={p} color={c === 'w' ? 'b' : 'w'} set={theme.set} finish={theme.finish} />
          </span>
        ))}
      </span>
      {lead > 0 && <span className="rv-lead num">+{lead}</span>}
      {accuracy !== null && <span className={`rv-pacc num${mine ? ' mine' : ''}`}>{accuracy.toFixed(1)}%</span>}
    </div>
  )
}
