const KEY = 'etyud:pending-user'

export const CHESS_NAME = /^[A-Za-z0-9_-]{3,25}$/

export function rememberName(name: string) {
  try {
    sessionStorage.setItem(KEY, name)
  } catch {}
}

export function pendingName(): string | null {
  try {
    const v = sessionStorage.getItem(KEY)
    return v && CHESS_NAME.test(v) ? v : null
  } catch {
    return null
  }
}

export function forgetName() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {}
}
