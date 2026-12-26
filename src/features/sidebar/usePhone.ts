import { useSyncExternalStore } from 'react'

const phone = window.matchMedia('(max-width: 767px)')

const subscribe = (listener: () => void) => {
  phone.addEventListener('change', listener)
  return () => phone.removeEventListener('change', listener)
}

export const usePhone = () => useSyncExternalStore(subscribe, () => phone.matches)
