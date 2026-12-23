import { auth, db } from './firebase-admin.ts'
import type { RawData } from '../shared/admin/types.ts'

async function listAccounts(): Promise<RawData['accounts']> {
  const out: RawData['accounts'] = []
  let pageToken: string | undefined
  do {
    const page = await auth.listUsers(1000, pageToken)
    for (const u of page.users) {
      const seen = u.metadata.lastRefreshTime ?? u.metadata.lastSignInTime
      out.push({
        uid: u.uid,
        email: u.email ?? '',
        createdAt: Date.parse(u.metadata.creationTime),
        lastVisit: seen ? Date.parse(seen) : null,
      })
    }
    pageToken = page.pageToken
  } while (pageToken)
  return out
}

export async function readRawData(): Promise<RawData> {
  const [accounts, users, games] = await Promise.all([
    listAccounts(),
    db.collection('users').get(),
    db.collectionGroup('games').select('analyzedAt', 'imported', 'game.me').get(),
  ])
  const streaks: RawData['streaks'] = {}
  for (const d of users.docs) {
    const { streak, best, lastDay } = d.data()
    if (lastDay) streaks[d.id] = { streak, best, lastDay }
  }
  const reviews = games.docs.flatMap((d) => {
    const uid = d.ref.parent.parent?.id
    const at = d.get('analyzedAt')?.toMillis() ?? null
    const username: string | undefined = d.get('game.me')
    return uid && (at !== null || d.get('imported')) ? [{ uid, at, username }] : []
  })
  return { accounts, streaks, reviews }
}
