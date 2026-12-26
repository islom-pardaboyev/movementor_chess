import { useEffect, useState } from 'react'
import { MODELS } from '../../lib/settings.ts'
import type { ModelId } from '../../lib/types.ts'
import type { EngineChoice } from './types.ts'

const KEY = 'etyud:lab-engine'

function load(): ModelId | null {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'full' || saved === 'lite' ? saved : null
  } catch {
    return null
  }
}

export function useEngineChoice(): EngineChoice {
  const [picked, setPicked] = useState(load)
  const [fullOk, setFullOk] = useState<boolean | null>(null)

  useEffect(() => {
    let live = true
    void fetch(MODELS.full.wasm, { method: 'HEAD' })
      .then((r) => live && setFullOk(r.ok && (r.headers.get('content-type') ?? '').includes('wasm')))
      .catch(() => live && setFullOk(false))
    return () => {
      live = false
    }
  }, [])

  const choose = (model: ModelId | null) => {
    setPicked(model)
    try {
      localStorage.setItem(KEY, model ?? 'none')
    } catch {}
  }

  return { model: picked === 'full' && fullOk === false ? 'lite' : picked, fullOk, choose }
}
