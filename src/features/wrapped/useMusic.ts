import { useCallback, useEffect, useState } from 'react'
import { hushMusic, keepSound, playMusic, primeMusic, soundOn } from './music.ts'
import type { Mood } from './score.ts'

export function useMusic(mood: Mood, playing: boolean) {
  const [on, setOn] = useState(soundOn)
  useEffect(() => {
    if (on && playing) void playMusic(mood)
    else hushMusic()
  }, [mood, on, playing])
  useEffect(() => hushMusic, [])
  const toggle = useCallback(() => {
    keepSound(!on)
    if (!on) primeMusic()
    setOn(!on)
  }, [on])
  return { on, toggle }
}
