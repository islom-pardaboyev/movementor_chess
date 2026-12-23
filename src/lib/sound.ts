import type { Move } from 'chess.js'

type Sound = 'move' | 'capture' | 'castle' | 'check' | 'mate'

export function soundFor(m?: Pick<Move, 'san'> & { captured?: unknown }): Sound {
  if (!m) return 'move'
  if (m.san.endsWith('#')) return 'mate'
  if (m.san.endsWith('+')) return 'check'
  if (m.captured) return 'capture'
  return m.san.startsWith('O-O') ? 'castle' : 'move'
}

let ctx: AudioContext | null = null

function partial(c: BaseAudioContext, at: number, freq: number, length: number, volume: number) {
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.frequency.setValueAtTime(freq, at)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(c.destination)
  osc.start(at)
  osc.stop(at + length)
}

function wood(c: BaseAudioContext, at: number, pitch: number, volume: number) {
  partial(c, at, pitch, 0.12, volume)
  partial(c, at, pitch * 2.76, 0.05, volume * 0.45)
  partial(c, at, pitch * 5.4, 0.025, volume * 0.2)
}

function mallet(c: BaseAudioContext, at: number, freq: number, length: number, volume: number) {
  partial(c, at, freq, length, volume)
  partial(c, at, freq * 4, length * 0.25, volume * 0.25)
}

function render(c: BaseAudioContext, kind: Sound, t: number) {
  if (kind === 'capture') {
    wood(c, t, 420, 0.34)
    wood(c, t + 0.055, 210, 0.5)
    return
  }
  wood(c, t, 260, 0.5)
  if (kind === 'castle') wood(c, t + 0.11, 300, 0.45)
  if (kind === 'check') [659, 988].forEach((f, i) => mallet(c, t + 0.06 + i * 0.09, f, 0.35, 0.22))
  if (kind === 'mate') {
    ;[523, 659, 784].forEach((f, i) => mallet(c, t + 0.1 + i * 0.11, f, 0.5, 0.2))
    ;[262, 523, 659, 1047].forEach((f) => mallet(c, t + 0.45, f, 0.9, 0.12))
  }
}

export function playSound(kind: Sound) {
  if (typeof AudioContext === 'undefined') return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  render(ctx, kind, ctx.currentTime)
}
