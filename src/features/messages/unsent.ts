const kept = new Map<string, { text: string; error: string }>()

export const unsent = (id: string) => kept.get(id)

export const forgetUnsent = (id: string) => void kept.delete(id)

export function keepUnsent(id: string, text: string, error: string) {
  const before = kept.get(id)
  kept.set(id, { text: before ? `${before.text}\n${text}` : text, error })
}
