import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Loader } from '../../components/Loader.tsx'
import { MaintenancePage } from './MaintenancePage.tsx'
import { useSiteStatus } from './useSiteStatus.ts'

const isExempt = (path: string) => path === '/auth' || path.startsWith('/admin')

export function SiteGate({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { closed, pending, until, message, user } = useSiteStatus()
  if (!closed || isExempt(pathname)) return children
  if (pending) return <Loader />
  return <MaintenancePage user={user} until={until} message={message} />
}
