import { Chess } from 'chess.js'
import type { Line, PositionEval } from './types.ts'

const ENGINE_URL = '/engine/stockfish-19-lite-single.js'

export class Engine {
  private worker: Worker
  private ready: Promise<void>
  private listener: ((line: string) => void) | null = null
  name = 'Stockfish'

  constructor(url: string = ENGINE_URL) {
    this.worker = new Worker(url)
    this.worker.onmessage = (e: MessageEvent) => this.listener?.(String(e.data))
    this.ready = new Promise((resolve, reject) => {
      this.worker.onerror = () => reject(new Error('engine'))
      this.listener = (l) => {
        if (l.startsWith('id name ')) this.name = l.slice(8).trim()
        if (l === 'uciok') {
          this.listener = (x) => x === 'readyok' && resolve()
          this.worker.postMessage('isready')
        }
      }
      this.worker.postMessage('uci')
    })
  }

  async init(multiPv: number) {
    await this.ready
    this.worker.postMessage(`setoption name MultiPV value ${multiPv}`)
    this.worker.postMessage('setoption name UCI_ShowWDL value true')
  }

  async evaluate(fen: string, depth: number, onDepth?: (e: PositionEval) => void): Promise<PositionEval> {
    const chess = new Chess(fen)
    if (chess.isCheckmate()) return { lines: [{ cp: chess.turn() === 'w' ? -10000 : 10000, pv: [] }] }
    if (chess.isDraw() || chess.isStalemate()) return { lines: [{ cp: 0, pv: [] }] }
    const sign = chess.turn() === 'w' ? 1 : -1
    const best = new Map<number, Line>()
    const snapshot = () => ({ lines: [...best.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v) })
    return new Promise((resolve) => {
      this.listener = (l) => {
        if (l.startsWith('info') && l.includes(' pv ') && !/ (lower|upper)bound/.test(l)) {
          const mpv = Number(/ multipv (\d+)/.exec(l)?.[1] ?? 1)
          const sc = / score (cp|mate) (-?\d+)/.exec(l)
          if (!sc) return
          const v = Number(sc[2]) * sign
          const pv = l.split(' pv ')[1]!.trim().split(/\s+/)
          const num = (k: string) => {
            const m = new RegExp(` ${k} (\\d+)`).exec(l)
            return m ? Number(m[1]) : undefined
          }
          const w = / wdl (\d+) (\d+) (\d+)/.exec(l)
          const wdl: [number, number, number] | undefined = w
            ? sign === 1
              ? [+w[1]!, +w[2]!, +w[3]!]
              : [+w[3]!, +w[2]!, +w[1]!]
            : undefined
          const info = {
            pv,
            depth: num('depth'),
            seldepth: num('seldepth'),
            nodes: num('nodes'),
            nps: num('nps'),
            time: num('time'),
            wdl,
          }
          if (mpv === 1 && (info.depth ?? 0) > (best.get(1)?.depth ?? Infinity)) onDepth?.(snapshot())
          best.set(mpv, sc[1] === 'cp' ? { cp: v, ...info } : { mate: v, ...info })
        } else if (l.startsWith('bestmove')) {
          this.listener = null
          resolve(snapshot())
        }
      }
      this.worker.postMessage('setoption name Skill Level value 20')
      this.worker.postMessage('ucinewgame')
      this.worker.postMessage(`position fen ${fen}`)
      this.worker.postMessage(`go depth ${depth}`)
    })
  }

  async bestMove(fen: string, skill: number, depth: number): Promise<string | null> {
    return new Promise((resolve) => {
      this.listener = (l) => {
        if (!l.startsWith('bestmove')) return
        this.listener = null
        const move = l.split(' ')[1]
        resolve(move && move !== '(none)' ? move : null)
      }
      this.worker.postMessage(`setoption name Skill Level value ${skill}`)
      this.worker.postMessage(`position fen ${fen}`)
      this.worker.postMessage(`go depth ${depth}`)
    })
  }

  interrupt() {
    this.worker.postMessage('stop')
  }

  stop() {
    this.listener = null
    this.worker.postMessage('stop')
  }
  terminate() {
    this.listener = null
    this.worker.terminate()
  }
}

export function pvToSan(fen: string, pv: string[], max = 6): string {
  const c = new Chess(fen)
  const first = c.turn() === 'w' ? c.moveNumber() : c.moveNumber()
  const out: string[] = []
  let n = first
  let white = c.turn() === 'w'
  for (const u of pv.slice(0, max)) {
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })
      out.push(white ? `${n}. ${m.san}` : out.length === 0 ? `${n}... ${m.san}` : m.san)
      if (!white) n++
      white = !white
    } catch {
      break
    }
  }
  return out.join(' ')
}
