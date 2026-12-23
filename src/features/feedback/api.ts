import type { User } from 'firebase/auth'
import type { FeedbackError, FeedbackRequest } from './types.ts'

export async function sendFeedback(user: User, req: FeedbackRequest): Promise<FeedbackError | null> {
  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { authorization: `Bearer ${await user.getIdToken()}`, 'content-type': 'application/json' },
      body: JSON.stringify(req),
    })
    if (res.ok) return null
    const { error } = (await res.json().catch(() => ({}))) as { error?: FeedbackError }
    return error ?? 'server'
  } catch {
    return 'server'
  }
}
