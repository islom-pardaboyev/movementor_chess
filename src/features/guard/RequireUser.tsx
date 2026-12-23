import { Navigate, useLocation } from 'react-router'
import { Loader } from '../../components/Loader.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import type { RequireUserProps } from './types.ts'

export function RequireUser({ children }: RequireUserProps) {
  const { user, loading } = useAuth()
  const { pathname, search } = useLocation()
  if (loading) return <Loader />
  if (!user) return <Navigate to={`/auth?next=${encodeURIComponent(pathname + search)}`} replace />
  return children
}
