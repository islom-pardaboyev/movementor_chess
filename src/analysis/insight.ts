import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js'
import { discovered, isLoose, lineTactics, swing, targetsFrom, threatensMate, tryUci, VALUE } from './motifs.ts'
import { lineWin } from './winpct.ts'
import type { Color, Fact, Insight, Line, Mark, MoveRow, PositionEval, Prize, Quality, Via } from './types.ts'

export const isGood = (q: Quality) => ['brilliant', 'great', 'tricky', 'book', 'best'].includes(q)

export function owedBy(history: { captured?: PieceSymbol }[]): number {
  let sum = 0
  for (let i = history.length - 1, sign = 1; i >= 0 && history[i]!.captured; i--, sign = -sign)
    sum += sign * VALUE[history[i]!.captured!]
  return Math.max(0, sum)
}

const BAD = ['inaccuracy', 'mistake', 'miss', 'blunder']
const CENTER = ['d4', 'e4', 'd5', 'e5']
const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')
const mateFor = (line: Line | undefined, color: Color) =>
  line?.mate !== undefined && line.mate !== 0 && line.mate > 0 === (color === 'w') ? Math.abs(line.mate) : null

function prize(gain: number, taken: PieceSymbol[]): Prize | null {
  if (gain < 1 || !taken.length) return null
  if (gain === 1) return 'p'
  if (gain === 2) return taken.includes('r') ? 'x' : 'p'
  const near = taken.filter((p) => Math.abs(VALUE[p] - gain) <= 1)
  near.sort((a, b) => Math.abs(VALUE[a] - gain) - Math.abs(VALUE[b] - gain))
  return near[0] ?? (gain >= 5 ? taken[0]! : 'm')
}

function viaOf(fen: string, uci: string, what: Prize): Via | null {
  const before = new Chess(fen)
  const c = new Chess(fen)
  const m = tryUci(c, uci)
  if (!m) return null
  if (what === 'm') return null
  const piece: PieceSymbol = what === 'x' ? 'r' : what
  const loose = !c.attackers(m.to, other(m.color)).length
  if (m.captured === piece) return loose && piece !== 'p' ? 'free' : null
  const targets = targetsFrom(c, m.to, m.color)
  if (targets.length >= 2 && targets.some((t) => t.piece === piece)) return 'fork'
  const line = lineTactics(c, m.to)[0]
  if (line && (line.front.piece === piece || line.back.piece === piece)) return line.kind
  return discovered(before, c, m)?.target.piece === piece ? 'discovered' : null
}

function losesCastling(fen: string, pv: string[], color: Color): boolean {
  const c = new Chess(fen)
  const rights = () => {
    const r = c.getCastlingRights(color)
    return r.k || r.q
  }
  if (!rights()) return false
  for (const uci of pv.slice(0, 4)) {
    const forced = c.turn() === color && c.inCheck()
    const m = tryUci(c, uci)
    if (!m) return false
    if (forced && m.piece === 'k' && !rights()) return true
  }
  return false
}

function replyArrows(fen: string, uci: string | undefined): Mark[] {
  const c = new Chess(fen)
  const m = tryUci(c, uci)
  if (!m) return []
  const out: Mark[] = [{ from: m.from, to: m.to, tone: 'danger' }]
  const targets = targetsFrom(c, m.to, m.color)
  if (targets.length >= 2) for (const t of targets) out.push({ from: m.to, to: t.square, tone: 'danger' })
  return out
}

function ownIdeas(before: Chess, after: Chess, m: Move, ply: number): Insight {
  const facts: Fact[] = []
  const arrows: Mark[] = []
  const threat = (from: Square, to: Square) => arrows.push({ from, to, tone: 'main' })
  const safe = !isLoose(after, m.to)
  if (safe) {
    const targets = targetsFrom(after, m.to, m.color).sort((x, y) => VALUE[y.piece] - VALUE[x.piece])
    const [a, b] = targets
    if (a && b) facts.push({ k: 'fork', a: a.piece, b: b.piece })
    const line = lineTactics(after, m.to)[0]
    if (line && !(a && b)) facts.push({ k: line.kind, a: line.front.piece, b: line.back.piece })
    if (a && !b && !line && a.piece !== 'k') facts.push({ k: 'attacks', p: a.piece })
    for (const t of targets) threat(m.to, t.square)
    if (line) threat(m.to, line.back.square)
  }
  const open = discovered(before, after, m)
  if (open) {
    facts.push({ k: 'discovered', p: open.target.piece })
    threat(open.from, open.target.square)
  }
  if (threatensMate(after)) facts.push({ k: 'mateThreat' })
  if (!m.captured && m.piece !== 'p' && m.piece !== 'k' && isLoose(before, m.from) && safe)
    facts.push({ k: 'escapes', p: m.piece })
  const home = m.color === 'w' ? '1' : '8'
  if (ply <= 20 && (m.piece === 'n' || m.piece === 'b') && m.from[1] === home) facts.push({ k: 'develops' })
  if (ply <= 20 && m.piece === 'p' && CENTER.includes(m.to)) facts.push({ k: 'center' })
  return { facts, arrows }
}

export function insight(
  fenBefore: string,
  row: MoveRow,
  before: PositionEval | undefined,
  after: PositionEval | undefined,
  owed = 0,
): Insight {
  const prev = new Chess(fenBefore)
  const next = new Chess(fenBefore)
  const m = tryUci(next, row.uci)
  if (!m) return { facts: [], arrows: [] }
  const me = m.color
  const opp = other(me)
  const fen = next.fen()
  const facts: Fact[] = []
  const arrows: Mark[] = []
  if (next.isCheckmate()) return { facts: [{ k: 'mate' }], arrows: [] }
  if (!BAD.includes(row.quality) && (m.flags.includes('k') || m.flags.includes('q'))) facts.push({ k: 'castle' })
  if (m.captured) facts.push({ k: 'capture', p: m.captured })
  if (m.promotion) facts.push({ k: 'promo', p: m.promotion })
  if (next.inCheck()) facts.push({ k: 'check' })

  const bad = BAD.includes(row.quality)
  const best = before?.lines[0]
  const bestUci = best?.pv[0]
  const reply = after?.lines[0]

  if (bad) {
    const mate = mateFor(reply, opp)
    const lost = reply ? swing(fen, reply.pv, opp, 4) : null
    const net = lost ? lost.gain - (m.captured ? VALUE[m.captured] : 0) : 0
    const what = lost ? prize(net, lost.taken) : null
    if (mate) facts.push({ k: 'allowsMate', n: mate })
    else if (what) {
      if (what !== 'p' && what !== 'x' && what !== 'm' && isLoose(next, m.to) && m.piece === what)
        facts.push({ k: 'hanging', p: m.piece })
      else facts.push({ k: 'allowsWin', p: what, via: viaOf(fen, reply!.pv[0]!, what) })
    } else if (reply && losesCastling(fen, reply.pv, me)) facts.push({ k: 'allowsCastleLoss' })

    if (best && bestUci && bestUci !== row.uci) {
      const missedMate = mateFor(best, me)
      const could = swing(fenBefore, best.pv, me, 4)
      const actual = swing(fenBefore, [row.uci, ...(reply?.pv ?? [])], me, 5).gain
      const gain = prize(could.gain - Math.max(actual, m.captured ? VALUE[m.captured] : 0, 0), could.taken)
      if (missedMate && !mateFor(reply, me)) facts.push({ k: 'missedMate', n: missedMate })
      else if (gain) facts.push({ k: 'missedWin', p: gain, via: viaOf(fenBefore, bestUci, gain) })
      else if (losesCastling(fenBefore, best.pv, opp)) facts.push({ k: 'forceCastleLoss' })
    }
    arrows.push(...replyArrows(fen, reply?.pv[0]))
  } else {
    const mate = mateFor(reply, me)
    const mated = mateFor(reply, opp)
    if (mate) facts.push({ k: 'givesMate', n: mate })
    if (mated) facts.push({ k: 'allowsMate', n: mated })
    const run = reply ? swing(fenBefore, [row.uci, ...reply.pv], me, 3) : null
    const net = run ? run.gain - owed : 0
    const what = run ? prize(net, run.taken) : null
    const given =
      m.piece !== 'p' &&
      m.piece !== 'k' &&
      !!run &&
      run.gain <= -2 &&
      !!reply?.pv[0]?.startsWith(m.to, 2) &&
      (me === 'w' ? lineWin(reply) : 100 - lineWin(reply)) >= 40
    if (given && ['brilliant', 'best', 'great'].includes(row.quality)) facts.push({ k: 'sacrifice', p: m.piece })
    else if (what && !mate && !mated && what !== m.captured && row.quality !== 'book')
      facts.push({ k: 'wins', p: what, via: viaOf(fenBefore, row.uci, what) })
    const own = ownIdeas(prev, next, m, row.ply)
    const told = facts.some((f) => f.k === 'wins' && f.via === 'fork')
    facts.push(...own.facts.filter((f) => !(what && f.k === 'attacks') && !(told && f.k === 'fork')))
    arrows.push(...own.arrows)
  }

  if (bestUci && bestUci !== row.uci && !isGood(row.quality))
    arrows.push({ from: bestUci.slice(0, 2), to: bestUci.slice(2, 4), tone: 'best' })
  return { facts, arrows: row.quality === 'book' ? [] : arrows }
}

export function suggestions(fen: string, cur: PositionEval | undefined) {
  return (cur?.lines ?? []).flatMap((line) => {
    const m = tryUci(new Chess(fen), line.pv[0])
    return m ? [{ uci: line.pv[0]!, san: m.san, from: m.from as string, to: m.to as string, line }] : []
  })
}
