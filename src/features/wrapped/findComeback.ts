import type { Comeback, YearGame } from './types.ts'

export function findComebackOf(games: YearGame[]): Promise<Comeback | null> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./scan.worker.ts', import.meta.url), { type: 'module' })
    const finish = (found: Comeback | null) => {
      worker.terminate()
      resolve(found)
    }
    worker.onmessage = (e: MessageEvent<Comeback | null>) => finish(e.data)
    worker.onerror = () => finish(null)
    const comeback = games.map(({ id, side, outcome, sans, foe, end, mated }) => ({
      id,
      side,
      outcome,
      sans,
      foe,
      end,
      mated,
    }))
    worker.postMessage({ comeback })
  })
}
