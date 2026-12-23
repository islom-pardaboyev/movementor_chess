import type { Session } from './cloud-docs.ts'

export async function session(): Promise<Session | null> {
  const { auth } = await import('./firebase.ts')
  await auth.authStateReady()
  const user = auth.currentUser
  if (!user) return null
  const fs = await import('firebase/firestore/lite')
  return { fs, db: fs.getFirestore(auth.app), uid: user.uid }
}

export async function inCloud<T>(fn: (s: Session) => Promise<T>): Promise<T | undefined> {
  try {
    const s = await session()
    return s ? await fn(s) : undefined
  } catch (e) {
    console.warn('cloud sync failed', (e as { code?: string }).code ?? e)
    return undefined
  }
}
