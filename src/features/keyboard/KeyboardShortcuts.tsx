import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { setAppearance } from '../appearance/store.ts'
import { useAccountPrefs } from '../preferences/store.ts'
import { toggleSide } from '../sidebar/store.ts'
import { wrappedShown, WRAPPED_PATH } from '../wrapped/config.ts'
import { actionFor, isPlain, isShortcut, moveIndex } from './rules.ts'
import { hasSidebar, sidebarItems, toggleMode } from './mode.ts'
import { isRecording, modePhase, setModePhase, useModePhase } from './store.ts'
import type { ActionId } from './types.ts'

const HOLD_DELAY = 180
const ROUTES: Partial<Record<ActionId, string>> = {
  home: '/',
  games: '/games',
  train: '/train',
  messages: '/messages',
  account: '/account',
  wrapped: WRAPPED_PATH,
}
const MOVES = ['ArrowUp', 'ArrowDown', 'Home', 'End']

const isBusy = (target: EventTarget | null) =>
  !!document.querySelector('dialog[open]') ||
  (target instanceof HTMLElement && (target.isContentEditable || !!target.closest('input, textarea, select, dialog')))

function flipTheme() {
  const box = document.querySelector('.sb-mode')?.getBoundingClientRect()
  const from = box && box.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined
  setAppearance(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light', from)
}

export function KeyboardShortcuts() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user } = useAuth()
  const { keys, shortcuts, holdHints } = useAccountPrefs()
  const phase = useModePhase()
  const { t: T } = useT()
  const signedIn = !!user

  useEffect(() => setModePhase('idle'), [pathname])

  useEffect(() => {
    if (!shortcuts) {
      setModePhase('idle')
      return
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    const release = () => {
      clearTimeout(timer)
      timer = undefined
      if (modePhase() === 'hold') setModePhase('idle')
    }

    const run = (action: ActionId) => {
      if (action === 'mode') return toggleMode()
      if (action === 'sidebar') return toggleSide()
      if (action === 'theme') return flipTheme()
      if (action === 'wrapped' && !(signedIn && wrappedShown())) return
      if (action === 'messages' && !signedIn) return
      navigate(ROUTES[action]!)
    }

    const swallow = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Alt') clearTimeout(timer)
      if (isRecording() || isBusy(e.target)) return
      if (e.key === 'Alt') {
        if (e.ctrlKey || e.metaKey) return release()
        e.preventDefault()
        if (holdHints && !e.repeat && modePhase() === 'idle' && hasSidebar())
          timer = setTimeout(() => modePhase() === 'idle' && setModePhase('hold'), HOLD_DELAY)
        return
      }
      const action = actionFor(keys, e.code)
      if (isShortcut(e)) {
        if (!action) return
        swallow(e)
        return run(action)
      }
      if (modePhase() !== 'on' || !isPlain(e)) return
      if (e.key === 'Escape') {
        swallow(e)
        return toggleMode()
      }
      if (MOVES.includes(e.key)) {
        swallow(e)
        const items = sidebarItems()
        items[moveIndex(items.indexOf(document.activeElement as HTMLElement), items.length, e.key)]?.focus()
        return
      }
      if (e.key === 'Enter' || e.key === ' ') return e.stopPropagation()
      if (action && !e.repeat) {
        swallow(e)
        run(action)
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== 'Alt') return
      if (!isBusy(e.target)) e.preventDefault()
      release()
    }

    const onPointerDown = (e: PointerEvent) => {
      if (modePhase() === 'on' && !(e.target as Element).closest('.sb')) setModePhase('idle')
    }

    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('blur', release)
    window.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      release()
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
      window.removeEventListener('blur', release)
      window.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [keys, shortcuts, holdHints, signedIn, navigate])

  return (
    <p className="sr-only" role="status">
      {phase === 'on' ? T.ui.keyboard.announce : ''}
    </p>
  )
}
