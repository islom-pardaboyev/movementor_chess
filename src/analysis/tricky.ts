import { Chess, type Move, type Square } from 'chess.js'

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }

export function isThreat(fen: string, uci: string): boolean {
  const c = new Chess(fen)
  let m: Move
  try {
    m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
  } catch {
    return false
  }
  return isSacrifice(c, m) || threatensMate(c) || isFork(c, m)
}

function isSacrifice(c: Chess, m: Move): boolean {
  if (m.piece === 'p' || m.piece === 'k') return false
  const takers = c.moves({ verbose: true }).filter((x) => x.to === m.to && x.captured)
  const gained = m.captured ? VALUE[m.captured]! : 0
  return takers.some((x) => VALUE[x.piece]! < VALUE[m.piece]!) && VALUE[m.piece]! - gained >= 2
}

function threatensMate(c: Chess): boolean {
  if (c.inCheck()) return false
  const [board, turn, castling] = c.fen().split(' ')
  const again = new Chess(`${board} ${turn === 'w' ? 'b' : 'w'} ${castling} - 0 1`)
  return again.moves().some((san) => san.endsWith('#'))
}

function isFork(c: Chess, m: Move): boolean {
  const piece = m.promotion ?? m.piece
  const them = c.turn()
  const targets = c
    .board()
    .flat()
    .filter((p) => {
      if (!p || p.color !== them || !c.attackers(p.square as Square, m.color).includes(m.to)) return false
      return VALUE[p.type]! > VALUE[piece]! || (p.type !== 'p' && !c.attackers(p.square, them).length)
    })
  return targets.length >= 2
}
