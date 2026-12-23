import type { AdminAction, AdminData, AdminError } from '../../../shared/admin/types.ts'

export type { AdminAction, AdminData, AdminError, AdminUser, UserQuery } from '../../../shared/admin/types.ts'

export type LoginError = 'credentials' | 'locked' | 'not-configured' | 'server'

export interface AdminState {
  status: 'loading' | 'denied' | 'login' | 'ready' | 'error'
  email: string
  data: AdminData | null
  updatedAt: number
  reload: () => void
  reloading: boolean
  logIn: (login: string, password: string) => Promise<LoginError | null>
  logOut: () => Promise<void>
  act: (action: AdminAction) => Promise<AdminError | null>
}

export interface UserFilter {
  by: 'createdAt' | 'lastVisit'
  from: string
  to: string
  label: string
}
