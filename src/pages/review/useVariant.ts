import { Chess, type Move } from 'chess.js'
import { useCallback, useMemo, useState } from 'react'
import { classify } from '../../analysis/classify.ts'
import type { MoveRow, PositionEval } from '../../analysis/types.ts'
import { useLiveEval } from '../../analysis/useLiveEval.ts'
import type { moveList } from '../../lib/pgn.ts'
import type { Prefs } from '../../lib/types.ts'
import type { Branch } from './types.ts'

export function useVariant(parsed: ReturnType<typeof moveList>, evals: PositionEval[], rows: MoveRow[], used: Prefs) {
  const max = parsed.fens.length - 1
  const [ply, setPly] = useState(0)
  const [branch, setBranch] = useState<Branch | null>(null)
  const line = useMemo(() => branch?.moves.slice(0, branch.at) ?? [], [branch])
  const live = useLiveEval(
    line.map((m) => m.after),
    used,
  )
  const path = useMemo(() => {
    if (!branch) return { moves: parsed.moves, fens: parsed.fens, evals: evals as (PositionEval | undefined)[] }
    return {
      moves: [...parsed.moves.slice(0, branch.from), ...line],
      fens: [...parsed.fens.slice(0, branch.from + 1), ...line.map((m) => m.after)],
      evals: [...evals.slice(0, branch.from + 1), ...line.map((m) => live.evals[m.after])],
    }
  }, [branch, line, parsed, evals, live.evals])
  const pathRows = useMemo(() => (branch ? classify(path.moves, path.fens, path.evals) : rows), [branch, path, rows])
  const at = branch ? branch.from + branch.at : ply

  const go = useCallback((n: number) => {
    setBranch(null)
    setPly(n)
  }, [])
  const step = useCallback(
    (d: 1 | -1) => {
      if (!branch) return setPly((p) => Math.max(0, Math.min(max, p + d)))
      const n = branch.at + d
      if (n <= 0) return go(branch.from)
      if (n <= branch.moves.length) setBranch({ ...branch, at: n })
    },
    [branch, max, go],
  )
  const tryMove = (...ucis: string[]) => {
    let b = branch
    let p = ply
    for (const uci of ucis) {
      const c = new Chess(b?.at ? b.moves[b.at - 1]!.after : parsed.fens[b ? b.from : p]!)
      let m: Move
      try {
        m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
      } catch {
        break
      }
      if (!b && parsed.moves[p]?.lan === m.lan) p++
      else if (!b) b = { from: p, moves: [m], at: 1 }
      else if (b.moves[b.at]?.lan === m.lan) b = { ...b, at: b.at + 1 }
      else b = { from: b.from, moves: [...b.moves.slice(0, b.at), m], at: b.at + 1 }
    }
    setPly(p)
    setBranch(b)
  }

  const select = (n: number) => branch && setBranch({ ...branch, at: n })
  const show = (from: number, ucis: string[], fromGame = false) => {
    const c = new Chess(fromGame ? parsed.fens[from]! : path.fens[from]!)
    const moves: Move[] = []
    for (const uci of ucis) {
      try {
        moves.push(c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }))
      } catch {
        break
      }
    }
    if (!moves.length) return 0
    if (!fromGame && branch && from >= branch.from) {
      const keep = branch.moves.slice(0, from - branch.from)
      setBranch({ from: branch.from, moves: [...keep, ...moves], at: keep.length + 1 })
    } else {
      setPly(from)
      setBranch({ from, moves, at: 1 })
    }
    return moves.length - 1
  }
  return { ply, at, max, branch, path, pathRows, live, go, step, tryMove, select, show }
}
