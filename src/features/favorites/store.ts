import type { User } from 'firebase/auth'

async function open(user: User) {
  const [fs, { auth }] = await Promise.all([import('firebase/firestore/lite'), import('../../lib/firebase.ts')])
  return { fs, ref: fs.doc(fs.getFirestore(auth.app), 'favorites', user.uid) }
}

export async function readFavorites(user: User): Promise<string[]> {
  const { fs, ref } = await open(user)
  const ids: unknown = (await fs.getDoc(ref)).data()?.ids
  return Array.isArray(ids) ? ids.filter((i): i is string => typeof i === 'string') : []
}

export async function writeFavorites(user: User, change: { add?: string[]; remove?: string }) {
  const { fs, ref } = await open(user)
  const ids = change.remove ? fs.arrayRemove(change.remove) : fs.arrayUnion(...(change.add ?? []))
  await fs.setDoc(ref, { ids }, { merge: true })
}

export async function deleteFavorites(user: User) {
  try {
    const { fs, ref } = await open(user)
    await fs.deleteDoc(ref)
  } catch (e) {
    const code = (e as { code?: string }).code
    if (code !== 'permission-denied' && code !== 'not-found') throw e
  }
}
