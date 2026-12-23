import { accountOf, json } from '../server/http.ts'
import { accessLists, readState } from '../server/site-store.ts'
import { isAllowed } from '../shared/site/rules.ts'
import type { AccessLists, SiteState } from '../shared/site/types.ts'

const TTL = 10_000
let cached: { at: number; state: SiteState; lists: AccessLists | null } | null = null

async function snapshot(withLists: boolean) {
  if (!cached || Date.now() - cached.at > TTL) cached = { at: Date.now(), state: await readState(), lists: null }
  if (withLists && !cached.lists) cached.lists = await accessLists()
  return cached
}

export async function GET(request: Request): Promise<Response> {
  const account = request.headers.has('authorization') ? await accountOf(request) : null
  if (!account) {
    const { state } = await snapshot(false)
    return json({ ...state, allowed: false }, 200, { 'Cache-Control': 'public, s-maxage=15' })
  }
  const { state, lists } = await snapshot(true)
  return json({ ...state, allowed: state.on && isAllowed(account, lists!) })
}
