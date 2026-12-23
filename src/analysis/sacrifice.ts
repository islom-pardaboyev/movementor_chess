import { Chess, type Move } from 'chess.js'
import { discovered, lineTactics, swing, targetsFrom, threatensMate, tryUci, VALUE } from './motifs.ts'
import type { Fact, Line, Mark, Offer, Sacrifice } from './types.ts'
import { formatEval, lineWin } from './winpct.ts'

export function offerOf(fen: string, uci: string): Offer | null {
  const c = new Chess(fen)
  const m = tryUci(c, uci)
  if (!m) return null
  const takes = c
    .moves({ verbose: true })
    .filter((x) => x.to === m.to && x.captured && (x.piece === 'k' || VALUE[x.piece] < VALUE[m.piece]))
    .sort((a, b) => VALUE[a.piece] - VALUE[b.piece])
  const take = takes[0]
  if (!take) return null
  return { piece: m.piece, accept: take.lan, fen: take.after }
}

function threatsOf(before: Chess, after: Chess, move: Move) {
  const { to, color } = move
  const facts: Fact[] = []
  const arrows: Mark[] = []
  const targets = targetsFrom(after, to, color).sort((x, y) => VALUE[y.piece] - VALUE[x.piece])
  const [a, b] = targets
  const line = lineTactics(after, to)[0]
  if (a && b) facts.push({ k: 'fork', a: a.piece, b: b.piece })
  else if (line) facts.push({ k: line.kind, a: line.front.piece, b: line.back.piece })
  else if (a && a.piece !== 'k') facts.push({ k: 'attacks', p: a.piece })
  for (const t of targets) arrows.push({ from: to, to: t.square, tone: 'threat' })
  const open = discovered(before, after, move)
  if (open) {
    facts.push({ k: 'discovered', p: open.target.piece })
    arrows.push({ from: open.from, to: open.target.square, tone: 'threat' })
  }
  if (threatensMate(after)) facts.push({ k: 'mateThreat' })
  return { facts, arrows }
}

export function sacrificeOf(fen: string, uci: string, line: Line | undefined): Sacrifice | null {
  const offer = offerOf(fen, uci)
  if (!offer || !line?.pv.length) return null
  const start = new Chess(fen)
  const color = start.turn()
  const win = color === 'w' ? lineWin(line) : 100 - lineWin(line)
  if (win < 40) return null

  const moved = new Chess(fen)
  const m = tryUci(moved, uci)!
  const taken = new Chess(moved.fen())
  const accept = tryUci(taken, offer.accept)!
  const replied = new Chess(offer.fen)
  const reply = tryUci(replied, line.pv[0])
  if (!reply) return null

  const own = threatsOf(start, moved, m)
  const back = threatsOf(taken, replied, reply)
  const tactic: Fact[] = []
  if (reply.captured) tactic.push({ k: 'capture', p: reply.captured })
  if (replied.inCheck() && !replied.isCheckmate()) tactic.push({ k: 'check' })
  tactic.push(...back.facts)

  const mate = line.mate !== undefined && line.mate > 0 === (color === 'w') ? Math.abs(line.mate) : undefined
  const gain = swing(fen, [uci, offer.accept, ...line.pv], color).gain

  return {
    piece: offer.piece,
    accept: accept.san,
    reply: reply.san,
    threats: own.facts,
    tactic,
    outcome: mate ? 'mate' : gain > 0 ? 'material' : gain === 0 ? 'regain' : 'position',
    mate,
    eval: formatEval(line),
    line: [offer.accept, ...line.pv.slice(0, 4)],
    arrows: [
      { from: accept.from, to: accept.to, tone: 'danger' },
      { from: reply.from, to: reply.to, tone: 'threat' },
      ...back.arrows,
    ],
  }
}
