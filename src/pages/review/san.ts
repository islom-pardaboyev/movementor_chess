import { Chess } from 'chess.js'

export const moveLabel = (moves: { before: string; color: string; san: string }[], i: number) =>
  `${new Chess(moves[i - 1]!.before).moveNumber()}${moves[i - 1]!.color === 'w' ? '.' : '…'} ${moves[i - 1]!.san}`

export function uciSan(fen: string, uci: string): string {
  try {
    return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san
  } catch {
    return uci
  }
}

export function sanList(fen: string, pv: string[]): string[] {
  const c = new Chess(fen)
  const out: string[] = []
  for (const u of pv) {
    try {
      out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san)
    } catch {
      break
    }
  }
  return out
}
