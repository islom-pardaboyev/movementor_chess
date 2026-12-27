import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 1240px)'

const subscribe = (notify: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

export const useNarrow = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches)
