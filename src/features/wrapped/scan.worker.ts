import { findComeback, type ComebackGame } from './comeback.ts'
import { candidatesOf, type ScanGame } from './scan.ts'

self.onmessage = (e: MessageEvent<ScanGame[] | { comeback: ComebackGame[] }>) => {
  if (!Array.isArray(e.data)) return self.postMessage(findComeback(e.data.comeback))
  for (const game of e.data) self.postMessage(candidatesOf(game))
}
