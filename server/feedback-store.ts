import { createHash } from 'node:crypto'
import { db } from './firebase-admin.ts'
import { dayOf } from '../shared/admin/rules.ts'
import {
  adminReply,
  hasUnread,
  latestUnread,
  markRead,
  MAX_LIST,
  MAX_MINE,
  MAX_NEW_PER_DAY,
  MAX_PER_DAY,
  nextLimit,
  sortThreads,
  unreadCount,
  userReply,
  type ThreadResult,
} from '../shared/feedback/rules.ts'
import type {
  FeedbackDoc,
  FeedbackError,
  FeedbackItem,
  FeedbackLimit,
  FeedbackList,
  FeedbackRequest,
  FeedbackStatus,
  MyBrief,
  MyThread,
  MyThreads,
} from '../shared/feedback/types.ts'

const feedback = () => db.collection('feedback')
const limitDoc = (uid: string) => db.doc(`feedbackLimits/${uid}`)

const anonLabel = (uid: string) => `User ${createHash('sha256').update(uid).digest('hex').slice(0, 4)}`

const toItem = (id: string, { uid, userReadAt: _read, ...rest }: FeedbackDoc): FeedbackItem => ({
  ...rest,
  id,
  user: anonLabel(uid),
})

const toThread = (id: string, d: FeedbackDoc): MyThread => ({
  id,
  kind: d.kind,
  page: d.page,
  createdAt: d.createdAt,
  messages: d.messages,
  unread: hasUnread(d.messages, d.userReadAt),
})

type Account = { uid: string; email: string }

export async function addFeedback({ uid }: Account, req: FeedbackRequest): Promise<boolean> {
  const ref = feedback().doc()
  const now = Date.now()
  return db.runTransaction(async (tx) => {
    const limit = nextLimit(
      (await tx.get(limitDoc(uid))).data() as FeedbackLimit | undefined,
      dayOf(now),
      MAX_NEW_PER_DAY,
    )
    if (!limit) return false
    const doc: FeedbackDoc = {
      uid,
      kind: req.kind,
      mood: req.mood,
      page: req.page,
      lang: req.lang,
      replyTo: req.replyEmail,
      status: 'new',
      createdAt: now,
      messages: [{ from: 'user', text: req.text, at: now }],
      userReadAt: now,
    }
    tx.set(limitDoc(uid), limit)
    tx.set(ref, doc)
    return true
  })
}

export async function listFeedback(): Promise<FeedbackList> {
  const snap = await feedback()
    .orderBy('createdAt', 'desc')
    .limit(MAX_LIST + 1)
    .get()
  const items = snap.docs.slice(0, MAX_LIST).map((d) => toItem(d.id, d.data() as FeedbackDoc))
  return { items, truncated: snap.size > MAX_LIST }
}

export async function countNewFeedback(): Promise<number> {
  return (await feedback().where('status', '==', 'new').count().get()).data().count
}

async function change(
  id: string,
  rule: (doc: FeedbackDoc | undefined) => ThreadResult,
  limit?: { uid: string; cap: number },
): Promise<FeedbackDoc | FeedbackError> {
  const ref = feedback().doc(id)
  return db.runTransaction(async (tx) => {
    const [snap, limitSnap] = await Promise.all([tx.get(ref), limit ? tx.get(limitDoc(limit.uid)) : null])
    const prev = snap.data() as FeedbackDoc | undefined
    const result = rule(prev)
    if (!result.ok) return result.error
    if (limit) {
      const next = nextLimit(limitSnap?.data() as FeedbackLimit | undefined, dayOf(Date.now()), limit.cap)
      if (!next) return 'limit'
      tx.set(limitDoc(limit.uid), next)
    }
    if (result.doc !== prev) tx.set(ref, result.doc)
    return result.doc
  })
}

export async function replyAsAdmin(id: string, text: string): Promise<FeedbackItem | FeedbackError> {
  const r = await change(id, (d) => adminReply(d, text, Date.now()))
  return typeof r === 'string' ? r : toItem(id, r)
}

export async function replyAsUser(uid: string, id: string, text: string): Promise<MyThread | FeedbackError> {
  const r = await change(id, (d) => userReply(d, uid, text, Date.now()), { uid, cap: MAX_PER_DAY })
  return typeof r === 'string' ? r : toThread(id, r)
}

export async function markThreadRead(uid: string, id: string): Promise<boolean> {
  return typeof (await change(id, (d) => markRead(d, uid, Date.now()))) !== 'string'
}

export async function setFeedbackStatus(id: string, status: FeedbackStatus): Promise<boolean> {
  const ref = feedback().doc(id)
  if (!(await ref.get()).exists) return false
  await ref.update({ status })
  return true
}

export async function removeFeedback(id: string): Promise<void> {
  await feedback().doc(id).delete()
}

async function mine(uid: string): Promise<{ id: string; doc: FeedbackDoc }[]> {
  const snap = await feedback().where('uid', '==', uid).limit(MAX_MINE).get()
  return snap.docs.map((d) => ({ id: d.id, doc: d.data() as FeedbackDoc }))
}

export async function myThreads(uid: string): Promise<MyThreads> {
  const threads = sortThreads((await mine(uid)).map(({ id, doc }) => toThread(id, doc)))
  return { threads, unread: unreadCount(threads) }
}

export async function myBrief(uid: string): Promise<MyBrief> {
  const all = await mine(uid)
  const latest = all
    .map(({ doc }) => latestUnread(doc.messages, doc.userReadAt))
    .filter((m) => m !== null)
    .sort((a, b) => a.at - b.at)
    .at(-1)
  return {
    unread: all.filter(({ doc }) => hasUnread(doc.messages, doc.userReadAt)).length,
    latest: latest ? { at: latest.at, text: latest.text } : null,
  }
}

export async function removeFeedbackOf(uid: string): Promise<void> {
  const snap = await feedback().where('uid', '==', uid).get()
  const batch = db.batch()
  for (const d of snap.docs) batch.delete(d.ref)
  batch.delete(limitDoc(uid))
  await batch.commit()
}
