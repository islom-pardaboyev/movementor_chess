export function remember<T>(ttl: number, load: (key: string) => Promise<T>) {
  let kept: { key: string; at: number; value: Promise<T> } | null = null
  return {
    get(key = ''): Promise<T> {
      if (kept?.key === key && Date.now() - kept.at < ttl) return kept.value
      const mine = { key, at: Date.now(), value: load(key) }
      kept = mine
      mine.value.catch(() => {
        if (kept === mine) kept = null
      })
      return mine.value
    },
    clear() {
      kept = null
    },
  }
}
