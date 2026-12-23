import type { ResetRequest } from '../../../shared/auth-mail/types.ts'

export async function resetRequest(body: ResetRequest): Promise<void> {
  const res = await fetch('/api/password-reset', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (res.ok) return
  const data = (await res.json().catch(() => null)) as { error?: string } | null
  throw new Error(data?.error ?? 'default')
}
