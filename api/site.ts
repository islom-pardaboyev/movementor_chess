import { accountOf, json } from '../server/http.ts'
import { siteSnapshot } from '../server/site-store.ts'
import { isAllowed } from '../shared/site/rules.ts'

export async function GET(request: Request): Promise<Response> {
  const account = request.headers.has('authorization') ? await accountOf(request) : null
  if (!account) {
    const { state } = await siteSnapshot(false)
    return json({ ...state, allowed: false }, 200, { 'Cache-Control': 'public, s-maxage=15' })
  }
  const { state, lists } = await siteSnapshot(true)
  return json({ ...state, allowed: state.on && isAllowed(account, lists!) })
}
