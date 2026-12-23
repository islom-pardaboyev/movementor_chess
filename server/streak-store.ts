import { FieldValue } from 'firebase-admin/firestore'
import { db } from './firebase-admin.ts'
import { visit } from '../shared/streak/rules.ts'
import type { Day, StreakDoc, StreakResult } from '../shared/streak/types.ts'

const users = () => db.collection('users')

export async function recordVisit(uid: string, day: Day): Promise<StreakResult> {
  const ref = users().doc(uid)
  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    const prev = snap.data() as StreakDoc | undefined
    const { doc, result } = visit(prev, day)
    if (doc !== prev)
      tx.set(ref, { ...doc, ...(snap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }) }, { merge: true })
    return result
  })
  return result
}

export async function removeUser(uid: string): Promise<void> {
  await db.recursiveDelete(users().doc(uid))
}
