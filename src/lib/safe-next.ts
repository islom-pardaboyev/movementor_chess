export function safeNext(v: string | null): string {
  const bad = (c: string) => c === '\\' || c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127
  const ok = !!v && v.startsWith('/') && !v.startsWith('//') && ![...v].some(bad)
  return ok ? v : '/games'
}
