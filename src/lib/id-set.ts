export function parseIds(json: string | null | undefined): string[] {
  try {
    const list: unknown = JSON.parse(json ?? '[]')
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export const unionIds = (a: string | null | undefined, b: string | null | undefined): string =>
  JSON.stringify([...new Set([...parseIds(a), ...parseIds(b)])])
