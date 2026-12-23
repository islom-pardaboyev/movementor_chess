interface NewsMarks {
  seen: number
  carded: number
}

const key = (uid: string) => `etyud:news:${uid}`

export function readMarks(uid: string): NewsMarks {
  try {
    const m = JSON.parse(localStorage.getItem(key(uid)) ?? 'null') as Partial<NewsMarks> | null
    return { seen: m?.seen ?? 0, carded: m?.carded ?? 0 }
  } catch {
    return { seen: 0, carded: 0 }
  }
}

export function saveMarks(uid: string, patch: Partial<NewsMarks>) {
  try {
    localStorage.setItem(key(uid), JSON.stringify({ ...readMarks(uid), ...patch }))
  } catch {}
}
