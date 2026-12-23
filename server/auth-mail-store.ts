import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import type { Transaction } from 'firebase-admin/firestore'
import { db } from './firebase-admin.ts'
import { checkCode, CODE_TTL_MS, LIMITS, loginDecision, takeQuota } from '../shared/auth-mail/rules.ts'
import type { CodeDoc, LoginDoc, LoginNotice, Quota } from '../shared/auth-mail/types.ts'

const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 32)
const hmac = (email: string, code: string) =>
  createHmac('sha256', process.env.PASS_SECRET!).update(`otp:${email}:${code}`).digest('hex')

const codeDoc = (email: string) => db.doc(`resetCodes/${sha(email)}`)
const limitDoc = (kind: string, key: string) => db.doc(`mailLimits/${kind}-${sha(key)}`)
const loginDoc = (uid: string) => db.doc(`logins/${uid}`)

type Slot = [kind: keyof typeof LIMITS, key: string]

async function takeAll(tx: Transaction, slots: Slot[], now: number): Promise<boolean> {
  const refs = slots.map(([kind, key]) => limitDoc(kind, key))
  const snaps = await Promise.all(refs.map((r) => tx.get(r)))
  const next = snaps.map((s, i) => takeQuota(s.data() as Quota | undefined, now, LIMITS[slots[i]![0]]))
  if (next.some((q) => !q)) return false
  next.forEach((q, i) => tx.set(refs[i]!, q!))
  return true
}

export const takeMailQuota = (...slots: Slot[]) => db.runTransaction((tx) => takeAll(tx, slots, Date.now()))

export async function issueCode(email: string, ip: string): Promise<string | null> {
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  return db.runTransaction(async (tx) => {
    const now = Date.now()
    const slots: Slot[] = [
      ['email', email],
      ['ip', ip],
    ]
    if (!(await takeAll(tx, slots, now))) return null
    tx.set(codeDoc(email), { hash: hmac(email, code), expiresAt: now + CODE_TTL_MS, attempts: 0 } satisfies CodeDoc)
    return code
  })
}

export async function consumeCode(email: string, code: string): Promise<boolean> {
  const ref = codeDoc(email)
  return db.runTransaction(async (tx) => {
    const doc = (await tx.get(ref)).data() as CodeDoc | undefined
    const matches = !!doc && timingSafeEqual(Buffer.from(doc.hash), Buffer.from(hmac(email, code)))
    const { ok, next } = checkCode(doc, matches, Date.now())
    if (next) tx.set(ref, next)
    else if (doc) tx.delete(ref)
    return ok
  })
}

export async function recordLogin(
  uid: string,
  device: string,
  createdAt: number,
  signedInAt: number,
): Promise<LoginNotice> {
  const ref = loginDoc(uid)
  return db.runTransaction(async (tx) => {
    const prev = (await tx.get(ref)).data() as LoginDoc | undefined
    const { notice, next } = loginDecision(prev, device, createdAt, signedInAt, Date.now())
    if (next) tx.set(ref, next)
    return notice
  })
}

export const removeLoginsOf = (uid: string) => loginDoc(uid).delete()
