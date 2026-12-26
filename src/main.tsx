import '@fontsource-variable/geologica'
import '@fontsource-variable/manrope'
import './styles/theme.css'
import './styles/bundle.css'
import './styles/pieces.css'
import './styles/base.css'
import './styles/shell.css'
import './styles/controls.css'
import './styles/sidebar-wide.css'
import './styles/sidebar.css'
import './features/keyboard/keyboard.css'
import './motion/motion.css'
import './styles/brand.css'
import { initMotion } from './motion/motion.ts'
import { initChunkRecovery } from './lib/chunk-recover.ts'
import './features/appearance/store.ts'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'

initChunkRecovery()
initMotion()
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
