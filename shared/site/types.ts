export interface SiteState {
  on: boolean
  until: number | null
  message: string
  ver: number
}

export interface SiteStatus extends SiteState {
  allowed: boolean
}

export interface Account {
  email: string
  verified: boolean
}

export interface AccessLists {
  admins: string[]
  allowed: string[]
}
