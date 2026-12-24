import { BEAT, STEMS, type Mood, type Stem } from './score.ts'
import { renderLoops, type Loops } from './synth.ts'

const KEY = 'etyud:wrapped-sound'
const VOLUME = 0.6
const FADE = 0.12
const BLEND = 0.09
const SUSPEND_MS = 600

interface Mix {
  sources: AudioBufferSourceNode[]
  gains: Record<Stem, GainNode>
  tone: BiquadFilterNode
  begun: number
}

let ctx: AudioContext | null = null
let master: GainNode | null = null
let loops: Promise<Loops> | null = null
let mix: Mix | null = null
let wanted: Mood | null = null
let sleep = 0

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function keepSound(on: boolean) {
  try {
    if (on) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, 'off')
  } catch {}
}

function wake(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  if (!ctx) {
    ctx = new AudioContext()
    const limit = ctx.createDynamicsCompressor()
    limit.threshold.value = -10
    limit.ratio.value = 8
    limit.connect(ctx.destination)
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(limit)
  }
  clearTimeout(sleep)
  if (ctx.state !== 'running') void ctx.resume().catch(() => {})
  return ctx
}

export function primeMusic() {
  const live = soundOn() && wake()
  if (!live) return
  loops ??= renderLoops(live)
  loops.catch(() => {
    loops = null
  })
}

function begin(live: AudioContext, sound: Loops, mood: Mood): Mix {
  const tone = live.createBiquadFilter()
  tone.type = 'lowpass'
  tone.frequency.value = mood.tone
  tone.connect(master!)
  const begun = live.currentTime + 0.06
  const gains = {} as Record<Stem, GainNode>
  const sources = STEMS.map((stem) => {
    const gain = live.createGain()
    gain.gain.value = mood[stem]
    gain.connect(tone)
    gains[stem] = gain
    const source = live.createBufferSource()
    source.buffer = sound[stem]
    source.loop = true
    source.connect(gain)
    source.start(begun)
    return source
  })
  return { sources, gains, tone, begun }
}

function blend(live: AudioContext, { gains, tone, begun }: Mix, mood: Mood) {
  const now = live.currentTime
  const beat = begun + Math.max(0, Math.ceil((now - begun) / BEAT)) * BEAT
  for (const stem of STEMS) {
    gains[stem].gain.cancelScheduledValues(now)
    gains[stem].gain.setTargetAtTime(mood[stem], mood[stem] ? beat : now, BLEND)
  }
  tone.frequency.cancelScheduledValues(now)
  tone.frequency.setTargetAtTime(mood.tone, now, BLEND * 2)
}

export async function playMusic(mood: Mood) {
  const last = wanted
  wanted = mood
  primeMusic()
  const sound = await loops?.catch(() => null)
  if (!sound || !ctx || wanted !== mood) return
  if (!mix) mix = begin(ctx, sound, mood)
  else if (last !== mood) blend(ctx, mix, mood)
  master!.gain.cancelScheduledValues(ctx.currentTime)
  master!.gain.setTargetAtTime(VOLUME, ctx.currentTime, FADE)
}

export function hushMusic() {
  wanted = null
  if (!ctx || !master) return
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(0, ctx.currentTime, FADE)
  clearTimeout(sleep)
  sleep = window.setTimeout(() => void ctx?.suspend().catch(() => {}), SUSPEND_MS)
}

export function stopMusic() {
  hushMusic()
  const at = (ctx?.currentTime ?? 0) + SUSPEND_MS / 1000 - 0.05
  mix?.sources.forEach((source) => source.stop(at))
  mix = null
  loops = null
}

export async function hitMusic() {
  const sound = wanted && (await loops)
  if (!sound || !ctx || !master || !wanted) return
  const source = ctx.createBufferSource()
  source.buffer = sound.hit
  source.connect(master)
  source.start()
}
