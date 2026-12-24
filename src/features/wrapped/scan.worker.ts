import { candidatesOf, type ScanGame } from './scan.ts'

self.onmessage = (e: MessageEvent<ScanGame[]>) => {
  for (const game of e.data) self.postMessage(candidatesOf(game))
}
