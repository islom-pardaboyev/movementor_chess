import { randomUUID } from 'node:crypto'
import { db } from './firebase-admin.ts'
import { applyDrillAction } from '../shared/drills/rules.ts'
import type { Drill, DrillAction, DrillError } from '../shared/drills/types.ts'

const doc = () => db.doc('site/drills')
const toList = (d: { items?: Drill[] } | undefined) => d?.items ?? []

export const listDrills = async () => toList((await doc().get()).data())

export async function changeDrills(action: DrillAction): Promise<Drill[] | DrillError> {
  return db.runTransaction(async (tx) => {
    const list = toList((await tx.get(doc())).data())
    const next = applyDrillAction(list, action, () => randomUUID().slice(0, 8))
    if (Array.isArray(next)) tx.set(doc(), { items: next })
    return next
  })
}
