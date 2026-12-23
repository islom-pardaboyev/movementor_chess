import { Chess } from 'chess.js'
import { isFeasible } from '../../../shared/drills/rules.ts'
import type { DrillInput } from '../../../shared/drills/types.ts'
import type { Engine } from '../../analysis/engine.ts'
import type { Line } from '../../analysis/types.ts'
import { lineWin } from '../../analysis/winpct.ts'
import { sanMove } from './game.ts'

const DEPTH = 20

export async function checkDrill(engine: Engine, drill: { fen: string; goal: Exclude<DrillInput['goal'], 'best'> }) {
  const white = lineWin((await engine.evaluate(drill.fen, DEPTH)).lines[0])
  const userWin = drill.fen.split(' ')[1] === 'w' ? white : 100 - white
  return { ok: isFeasible(drill.goal, userWin), userWin: Math.round(userWin) }
}

const UNIQUE = 10

export async function checkLine(engine: Engine, fen: string, solution: readonly string[]) {
  const game = new Chess(fen)
  for (const [i, san] of solution.entries()) {
    if (i % 2 === 0) {
      const after = new Chess(game.fen())
      after.move(san)
      if (!after.isCheckmate()) {
        const [best, second] = (await engine.evaluate(game.fen(), DEPTH)).lines
        const uci = sanMove(game.fen(), san)
        if (best?.pv[0] !== uci) {
          const better = best?.pv[0] ? new Chess(game.fen()).move(toUci(best.pv[0])).san : '?'
          return `${san} is not the best move (engine prefers ${better})`
        }
        if (second && !unique(game.turn(), best, second)) return `${san} is not the only good move`
      }
    }
    game.move(san)
  }
  return null
}

const toUci = (u: string) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })

function unique(turn: 'w' | 'b', best: Line, second: Line) {
  if (best.mate !== undefined && second.mate !== undefined && best.mate > 0 === second.mate > 0)
    return Math.abs(second.mate) > Math.abs(best.mate)
  return (lineWin(best) - lineWin(second)) * (turn === 'w' ? 1 : -1) >= UNIQUE
}
