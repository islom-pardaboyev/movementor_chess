import type { User } from 'firebase/auth'
import type { FeedbackError } from '../../../shared/feedback/types.ts'
import type { MyBrief, MyThread, MyThreads } from './types.ts'

async function call(user: User, url: string, method = 'GET', body?: unknown) {
  return fetch(url, {
    method,
    headers: { authorization: `Bearer ${await user.getIdToken()}`, 'content-type': 'application/json' },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })
}

export async function fetchBrief(user: User): Promise<MyBrief> {
  const res = await call(user, '/api/messages?brief=1')
  if (!res.ok) throw new Error(`messages ${res.status}`)
  return (await res.json()) as MyBrief
}

export async function fetchThreads(user: User): Promise<MyThreads> {
  const res = await call(user, '/api/messages')
  if (!res.ok) throw new Error(`messages ${res.status}`)
  return (await res.json()) as MyThreads
}

export async function markRead(user: User, id: string): Promise<void> {
  await call(user, '/api/messages', 'POST', { action: 'read', id }).catch(() => {})
}

export async function sendReply(user: User, id: string, text: string): Promise<MyThread | FeedbackError> {
  try {
    const res = await call(user, '/api/messages', 'POST', { action: 'reply', id, text })
    const body = (await res.json().catch(() => ({}))) as { thread?: MyThread; error?: FeedbackError }
    return res.ok && body.thread ? body.thread : (body.error ?? 'server')
  } catch {
    return 'server'
  }
}
