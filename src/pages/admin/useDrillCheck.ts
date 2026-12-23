import { useRef, useState } from 'react'
import { parseImport } from '../../../shared/drills/rules.ts'
import type { Drill, DrillInput } from '../../../shared/drills/types.ts'
import { Engine } from '../../analysis/engine.ts'
import { checkDrill, checkLine } from '../../features/drills/check.ts'
import { MODELS } from '../../lib/settings.ts'

export interface CheckResult {
  drill: DrillInput | null
  error: string | null
}

const keyOf = (d: DrillInput) => `${d.fen}|${d.goal}`

export function useDrillCheck(drills: Drill[], editing: Drill | null) {
  const [json, setJson] = useState(() => (editing ? inputJson(editing) : ''))
  const [results, setResults] = useState<CheckResult[] | null>(null)
  const [problem, setProblem] = useState('')
  const [step, setStep] = useState(0)
  const [total, setTotal] = useState(0)
  const round = useRef(0)

  const write = (text: string) => {
    round.current++
    setJson(text)
    setResults(null)
    setProblem('')
    setStep(0)
  }
  const check = async () => {
    const mine = ++round.current
    setProblem('')
    const parsed = parseImport(json)
    if (!parsed.ok) {
      setResults(null)
      return setProblem(parsed.error)
    }
    if (editing && parsed.items.length !== 1) return setProblem('Editing takes exactly one drill.')
    const taken = new Set(drills.filter((d) => d.id !== editing?.id).map(keyOf))
    const next: CheckResult[] = parsed.items.map((item) => {
      if (!item.ok) return { drill: null, error: item.error }
      const repeated = taken.has(keyOf(item.drill))
      taken.add(keyOf(item.drill))
      return { drill: item.drill, error: repeated ? 'Already in the list' : null }
    })
    setTotal(next.length)
    setStep(1)
    const engine = new Engine(MODELS.lite.url)
    try {
      await engine.init(2)
      for (const [i, r] of next.entries()) {
        if (!r.drill || r.error) continue
        setStep(i + 1)
        const { fen, goal, solution } = r.drill
        let error: string | null = null
        if (goal === 'best') error = await checkLine(engine, fen, solution ?? [])
        else {
          const { ok, userWin } = await checkDrill(engine, { fen, goal })
          if (!ok) error = `Goal looks out of reach (engine gives ${userWin}%)`
        }
        if (mine !== round.current) return
        if (error) next[i] = { ...r, error }
      }
      setResults(next)
    } catch {
      if (mine === round.current) setProblem("The engine couldn't start. Reload the page.")
    } finally {
      engine.terminate()
      if (mine === round.current) setStep(0)
    }
  }

  return { json, write, results, problem, setProblem, step, total, check }
}

function inputJson(drill: Drill) {
  const { id: _id, hidden: _hidden, ...input } = drill
  return JSON.stringify(input, null, 2)
}
