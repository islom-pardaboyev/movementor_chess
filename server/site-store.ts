import { db } from './firebase-admin.ts'
import { isAllowed, isEmail, normalizeEmail } from '../shared/site/rules.ts'
import type { AccessState, AdminAction, AdminError } from '../shared/admin/types.ts'
import type { AccessLists, Account, SiteState } from '../shared/site/types.ts'

const MAX_ALLOWED = 200
const publicDoc = () => db.doc('site/public')
const accessDoc = () => db.doc('site/access')

export const adminEmails = () => (process.env.ADMIN_EMAILS ?? '').split(',').map(normalizeEmail).filter(Boolean)

const toState = (d: Partial<SiteState> | undefined): SiteState => ({
  on: d?.on === true,
  until: typeof d?.until === 'number' ? d.until : null,
  message: typeof d?.message === 'string' ? d.message : '',
  ver: d?.ver ?? 0,
})
const toList = (d: { emails?: string[] } | undefined) => d?.emails ?? []

export const readState = async () => toState((await publicDoc().get()).data())

export async function readAccess(): Promise<AccessState> {
  const [site, access] = await Promise.all([publicDoc().get(), accessDoc().get()])
  return { site: toState(site.data()), allowed: toList(access.data()) }
}

export async function accessLists(): Promise<AccessLists> {
  return { admins: adminEmails(), allowed: toList((await accessDoc().get()).data()) }
}

export async function isOpenTo(account: Account | null): Promise<boolean> {
  if (!(await readState()).on) return true
  return isAllowed(account, await accessLists())
}

export async function applyAction(action: AdminAction): Promise<AccessState | AdminError> {
  return db.runTransaction(async (tx) => {
    const [site, access] = await Promise.all([tx.get(publicDoc()), tx.get(accessDoc())])
    const state = toState(site.data())
    let allowed = toList(access.data())
    if (action.action === 'maintenance') {
      state.on = action.on
      state.until = action.on ? action.until : null
      state.message = action.on ? action.message : ''
    } else {
      const email = normalizeEmail(action.email)
      if (action.action === 'disallow') allowed = allowed.filter((e) => e !== email)
      else if (!isEmail(email)) return 'bad-email'
      else if (allowed.includes(email) || adminEmails().includes(email)) return 'exists'
      else if (allowed.length >= MAX_ALLOWED) return 'full'
      else allowed = [...allowed, email]
      tx.set(accessDoc(), { emails: allowed })
    }
    state.ver += 1
    tx.set(publicDoc(), state)
    return { site: state, allowed }
  })
}
