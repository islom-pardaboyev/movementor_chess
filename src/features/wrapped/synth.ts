import { BEAT, DRUMS, LOOP, NOTES, STEP, STEMS, type Drum, type Note, type Stem } from './score.ts'

const TAIL = 2.4
const HIT_SECONDS = 2.6
const ECHO = STEP * 3
const NOISE_SECONDS = 2
const DUCK = 0.018

export type Loops = Record<Stem | 'hit', AudioBuffer>

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

function noiseOf(ctx: BaseAudioContext) {
  const buffer = ctx.createBuffer(1, NOISE_SECONDS * ctx.sampleRate, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let seed = 64
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    data[i] = seed / 2 ** 31 - 1
  }
  return buffer
}

function gainOf(ctx: BaseAudioContext, to: AudioNode, value = 1) {
  const node = ctx.createGain()
  node.gain.value = value
  node.connect(to)
  return node
}

function filterOf(ctx: BaseAudioContext, to: AudioNode, type: BiquadFilterType, frequency: number, q = 0.7) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  node.connect(to)
  return node
}

function panOf(ctx: BaseAudioContext, to: AudioNode, pan: number) {
  const node = ctx.createStereoPanner()
  node.pan.value = pan
  node.connect(to)
  return node
}

function toneOf(
  ctx: BaseAudioContext,
  to: AudioNode,
  type: OscillatorType,
  frequency: number,
  from: number,
  until: number,
) {
  const node = ctx.createOscillator()
  node.type = type
  node.frequency.value = frequency
  node.connect(to)
  node.start(from)
  node.stop(until)
  return node
}

function hiss(ctx: BaseAudioContext, noise: AudioBuffer, to: AudioNode, from: number, seconds: number) {
  const node = ctx.createBufferSource()
  node.buffer = noise
  node.connect(to)
  node.start(from, (from * 0.37) % 1, seconds)
}

function pluck(gain: AudioParam, from: number, peak: number, attack: number, fall: number) {
  gain.setValueAtTime(0, from)
  gain.linearRampToValueAtTime(peak, from + attack)
  gain.setTargetAtTime(0, from + attack, fall)
}

function echo(ctx: BaseAudioContext, to: AudioNode, wet: number) {
  const input = gainOf(ctx, to)
  const send = gainOf(ctx, to, wet)
  const delay = ctx.createDelay(1)
  delay.delayTime.value = ECHO
  const back = gainOf(ctx, delay, 0.36)
  const dull = filterOf(ctx, back, 'lowpass', 2600)
  input.connect(delay)
  delay.connect(dull)
  delay.connect(send)
  return input
}

function pumped(ctx: BaseAudioContext, to: AudioNode, floor: number) {
  const node = gainOf(ctx, to)
  for (let beat = 0; beat * BEAT < LOOP + TAIL; beat++) {
    const from = beat * BEAT
    node.gain.setValueAtTime(1, from)
    node.gain.linearRampToValueAtTime(floor, from + DUCK)
    node.gain.linearRampToValueAtTime(1, from + BEAT * 0.62)
  }
  return node
}

type Play = (ctx: BaseAudioContext, to: AudioNode, note: Note, from: number, seconds: number) => void

const padNote: Play = (ctx, to, { midi }, from, seconds) => {
  const swell = gainOf(ctx, to, 0)
  swell.gain.setValueAtTime(0, from)
  swell.gain.linearRampToValueAtTime(0.075, from + 0.25)
  swell.gain.setValueAtTime(0.075, from + seconds)
  swell.gain.linearRampToValueAtTime(0, from + seconds + 0.5)
  for (const [detune, pan] of [
    [-9, -0.7],
    [0, 0],
    [8, 0.7],
  ] as const) {
    toneOf(ctx, panOf(ctx, swell, pan), 'sawtooth', hz(midi), from, from + seconds + 0.55).detune.value = detune
  }
}

const keyNote: Play = (ctx, to, { midi, gain }, from, seconds) => {
  const until = from + seconds + 0.7
  const loud = gainOf(ctx, panOf(ctx, to, ((midi % 5) - 2) * 0.18), 0)
  pluck(loud.gain, from, 0.21 * gain, 0.004, 0.16)
  const carrier = toneOf(ctx, loud, 'sine', hz(midi), from, until)
  const depth = ctx.createGain()
  depth.gain.value = 0
  depth.connect(carrier.frequency)
  pluck(depth.gain, from, hz(midi) * 1.5 * gain, 0.002, 0.07)
  toneOf(ctx, depth, 'sine', hz(midi) * 2, from, until)
}

const bassNote: Play = (ctx, to, { midi, gain }, from, seconds) => {
  const until = from + seconds + 0.2
  const loud = gainOf(ctx, to, 0)
  loud.gain.setValueAtTime(0, from)
  loud.gain.linearRampToValueAtTime(0.27 * gain, from + 0.008)
  loud.gain.setTargetAtTime(0, from + seconds * 0.7, 0.04)
  const bright = filterOf(ctx, loud, 'lowpass', 900, 2)
  bright.frequency.setValueAtTime(900, from)
  bright.frequency.setTargetAtTime(220, from, 0.07)
  toneOf(ctx, gainOf(ctx, bright, 0.55), 'sawtooth', hz(midi), from, until)
  toneOf(ctx, loud, 'sine', hz(midi), from, until)
}

const bellNote: Play = (ctx, to, { midi, gain }, from, seconds) => {
  const until = from + seconds + 1
  for (const [ratio, level, fall] of [
    [1, 0.15, 0.3],
    [2, 0.045, 0.16],
    [4.01, 0.022, 0.05],
  ] as const) {
    const loud = gainOf(ctx, to, 0)
    pluck(loud.gain, from, level * gain, 0.003, fall)
    toneOf(ctx, loud, 'sine', hz(midi) * ratio, from, until)
  }
}

function boom(
  ctx: BaseAudioContext,
  to: AudioNode,
  from: number,
  peak: number,
  high: number,
  low: number,
  fall: number,
) {
  const loud = gainOf(ctx, to, 0)
  pluck(loud.gain, from, peak, 0.002, fall)
  const body = toneOf(ctx, loud, 'sine', high, from, from + fall * 7)
  body.frequency.setValueAtTime(high, from)
  body.frequency.exponentialRampToValueAtTime(low, from + 0.09)
}

function playDrum(ctx: BaseAudioContext, to: AudioNode, noise: AudioBuffer, drum: Drum, from: number, gain: number) {
  if (drum === 'kick') return boom(ctx, to, from, 0.5 * gain, 165, 48, 0.1)
  const loud = gainOf(ctx, to, 0)
  if (drum === 'clap') {
    for (const late of [0, 0.011, 0.022]) {
      loud.gain.setValueAtTime(0.3 * gain, from + late)
      loud.gain.setTargetAtTime(0, from + late, 0.006)
    }
    loud.gain.setValueAtTime(0.26 * gain, from + 0.03)
    loud.gain.setTargetAtTime(0, from + 0.03, 0.055)
    return hiss(ctx, noise, filterOf(ctx, loud, 'bandpass', 1700, 0.9), from, 0.4)
  }
  const open = drum === 'open'
  pluck(loud.gain, from, (open ? 0.1 : 0.055) * gain, 0.001, open ? 0.055 : 0.016)
  hiss(ctx, noise, filterOf(ctx, loud, 'highpass', open ? 7000 : 8500), from, open ? 0.4 : 0.12)
}

const PLAY: Record<Exclude<Stem, 'drums'>, Play> = { pad: padNote, keys: keyNote, bass: bassNote, lead: bellNote }

function wire(ctx: BaseAudioContext, stem: Stem): AudioNode {
  const out = ctx.destination
  if (stem === 'pad') return filterOf(ctx, pumped(ctx, out, 0.45), 'lowpass', 1500, 0.5)
  if (stem === 'keys') return echo(ctx, pumped(ctx, out, 0.6), 0.28)
  if (stem === 'bass') return pumped(ctx, out, 0.35)
  if (stem === 'lead') return echo(ctx, out, 0.4)
  return out
}

function folded(ctx: BaseAudioContext, long: AudioBuffer): AudioBuffer {
  const length = Math.round(LOOP * long.sampleRate)
  const loop = ctx.createBuffer(long.numberOfChannels, length, long.sampleRate)
  for (let c = 0; c < long.numberOfChannels; c++) {
    const from = long.getChannelData(c)
    const to = loop.getChannelData(c)
    to.set(from.subarray(0, length))
    for (let i = length; i < from.length; i++) to[i - length]! += from[i]!
  }
  return loop
}

async function renderStem(live: BaseAudioContext, stem: Stem): Promise<AudioBuffer> {
  const mono = stem === 'bass' || stem === 'drums'
  const ctx = new OfflineAudioContext(mono ? 1 : 2, Math.round((LOOP + TAIL) * live.sampleRate), live.sampleRate)
  const to = wire(ctx, stem)
  if (stem === 'drums') {
    const noise = noiseOf(ctx)
    for (const { at, drum, gain } of DRUMS) playDrum(ctx, to, noise, drum, at * STEP, gain)
  } else {
    for (const note of NOTES[stem]) PLAY[stem](ctx, to, note, note.at * STEP, note.steps * STEP)
  }
  return folded(live, await ctx.startRendering())
}

function renderHit(live: BaseAudioContext): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, HIT_SECONDS * live.sampleRate, live.sampleRate)
  const out = ctx.destination
  boom(ctx, out, 0, 0.6, 120, 36, 0.32)
  const crash = gainOf(ctx, out, 0)
  pluck(crash.gain, 0, 0.16, 0.002, 0.42)
  hiss(ctx, noiseOf(ctx), filterOf(ctx, crash, 'highpass', 5200), 0, 1.9)
  const bells = echo(ctx, out, 0.5)
  for (const [i, midi] of [72, 76, 79, 84, 88].entries()) {
    bellNote(ctx, bells, { at: 0, midi, steps: 0, gain: 0.8 }, 0.01 + i * 0.045, 0.6)
  }
  return ctx.startRendering()
}

export async function renderLoops(live: BaseAudioContext): Promise<Loops> {
  const loops = await Promise.all(STEMS.map(async (stem) => [stem, await renderStem(live, stem)] as const))
  return { ...(Object.fromEntries(loops) as Record<Stem, AudioBuffer>), hit: await renderHit(live) }
}
