import { useCallback, useEffect, useRef } from 'react'
import { Engine } from '../../analysis/engine.ts'
import type { PositionEval } from '../../analysis/types.ts'
import { MODELS } from '../../lib/settings.ts'

const DEPTH = 14

export function useMoveCheck(enabled: boolean) {
  const engine = useRef<{ e: Engine; ready: Promise<void> } | null>(null)
  useEffect(() => {
    if (!enabled) return
    const e = new Engine(MODELS.lite.url)
    const ready = e.init(1)
    ready.catch(() => {})
    engine.current = { e, ready }
    return () => {
      e.terminate()
      engine.current = null
    }
  }, [enabled])
  return useCallback(async (fen: string): Promise<PositionEval | null> => {
    const cur = engine.current
    if (!cur) return null
    try {
      await cur.ready
      return await cur.e.evaluate(fen, DEPTH)
    } catch {
      return null
    }
  }, [])
}
