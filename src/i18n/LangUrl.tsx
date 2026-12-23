import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useT } from './index.tsx'
import { HOME_PATHS, isHomePath } from './urls.ts'

export function LangUrl() {
  const { lang } = useT()
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    if (isHomePath(pathname) && pathname !== HOME_PATHS[lang])
      void navigate({ pathname: HOME_PATHS[lang], search, hash }, { replace: true })
  }, [lang, pathname, search, hash, navigate])
  return null
}
