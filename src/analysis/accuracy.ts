export function accuracy(losses: number[]): number | null {
  if (!losses.length) return null
  const avg = losses.reduce((a, b) => a + b, 0) / losses.length
  const v = 103.1668 * Math.exp(-0.04354 * avg) - 3.1669
  return Math.max(0, Math.min(100, v))
}
