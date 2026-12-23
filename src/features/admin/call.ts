import type { User } from 'firebase/auth'

export async function call(user: User, url: string, method = 'GET', body?: unknown) {
  return fetch(url, {
    method,
    headers: { authorization: `Bearer ${await user.getIdToken()}`, 'content-type': 'application/json' },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })
}
