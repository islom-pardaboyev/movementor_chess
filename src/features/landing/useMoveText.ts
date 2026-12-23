import { useT } from '../../i18n/index.tsx'
import { evalAt, evalText, moveQuality } from './board.ts'
import { GAME } from './game.ts'

export function useMoveText(ply: number) {
  const { t: T } = useT()
  const t = T.landing
  const quality = moveQuality(ply)
  const move = ply ? GAME[ply - 1]! : null
  const showBest = move && move[5] !== move[0] && !['book', 'excellent', 'good'].includes(move[4])
  return {
    quality,
    ev: evalText(evalAt(ply)),
    san: move ? `${Math.ceil(ply / 2)}${ply % 2 ? '. ' : '… '}${move[0]}` : t.start,
    name: quality ? T.review.qualities[quality] : '',
    desc: quality ? T.home.legend[quality] : t.startD,
    best: showBest ? `${t.bestWas}: ${move[5]}` : '',
    nameColor: quality ? `var(--q-${quality}-text)` : undefined,
  }
}
