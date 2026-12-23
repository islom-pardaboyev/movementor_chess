import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
const from = 'node_modules/stockfish/bin'
const to = 'public/engine'
mkdirSync(to, { recursive: true })
for (const f of ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']) {
  if (!existsSync(`${from}/${f}`)) throw new Error(`${from}/${f} topilmadi: npm install qiling`)
  copyFileSync(`${from}/${f}`, `${to}/${f}`)
}
console.log('engine nusxalandi')
if (process.env.ENGINE_FULL === '1') {
  for (const f of ['stockfish-19-single.js', 'stockfish-19-single.wasm']) copyFileSync(`${from}/${f}`, `${to}/${f}`)
  console.log("to'liq model nusxalandi")
}
