import type { User } from 'firebase/auth'
import type { Day, StreakResult } from './types.ts'

const headers = async (user: User) => ({ authorization: `Bearer ${await user.getIdToken()}` })

export async function sendVisit(user: User, day: Day): Promise<StreakResult> {
  const res = await fetch('/api/streak', {
    method: 'POST',
    headers: { ...(await headers(user)), 'content-type': 'application/json' },
    body: JSON.stringify({ day }),
  })
  if (!res.ok) throw new Error(`streak ${res.status}`)
  return (await res.json()) as StreakResult
}

export async function deleteStreak(user: User): Promise<void> {
  const res = await fetch('/api/streak', { method: 'DELETE', headers: await headers(user) })
  if (!res.ok) throw new Error(`streak ${res.status}`)
}
