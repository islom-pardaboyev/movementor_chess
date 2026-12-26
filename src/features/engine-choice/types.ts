import type { ModelId } from '../../lib/types.ts'

export interface EngineChoice {
  model: ModelId | null
  fullOk: boolean | null
  choose: (model: ModelId | null) => void
}
