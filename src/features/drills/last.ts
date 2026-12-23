const KEY = 'etyud:drill-last'

interface LastDrill {
  id: string
  passed: boolean
}

export function loadLastDrill(): LastDrill | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as LastDrill | null
    return v && typeof v.id === 'string' ? v : null
  } catch {
    return null
  }
}

export function saveLastDrill(value: LastDrill) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value))
  } catch {}
}
