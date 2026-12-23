import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  indexedDBLocalPersistence,
  initializeAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  onAuthStateChanged,
  signOut as fbSignOut,
  updateProfile,
  deleteUser,
  getAdditionalUserInfo,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  EmailAuthProvider,
  type User,
  browserPopupRedirectResolver,
} from 'firebase/auth'
import { firebaseConfig } from '../../server/firebase-config.ts'
import { authGate } from './auth-gate.ts'

const app = initializeApp(firebaseConfig)
export const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })

const gate = authGate<User>(
  (cb) => onAuthStateChanged(auth, cb),
  () => auth.currentUser,
)
export const watchAuth = gate.watch

const popup = () => signInWithPopup(auth, new GoogleAuthProvider(), browserPopupRedirectResolver)

export async function googleSignIn(allowNew = true) {
  if (allowNew) return popup()
  return gate.hold(async () => {
    const cred = await popup()
    if (getAdditionalUserInfo(cred)?.isNewUser) {
      await deleteUser(cred.user)
      throw Object.assign(new Error('consent required'), { code: 'app/consent-required' })
    }
    return cred
  })
}
export const emailSignIn = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password)
export const emailSignUp = (email: string, password: string) => createUserWithEmailAndPassword(auth, email, password)
export const signOut = () => fbSignOut(auth)

export const renameUser = (user: User, name: string) => updateProfile(user, { displayName: name })

export async function deleteAccount(user: User, password?: string, beforeDelete?: () => Promise<void>) {
  if (password !== undefined)
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password))
  else await reauthenticateWithPopup(user, new GoogleAuthProvider(), browserPopupRedirectResolver)
  await beforeDelete?.().catch((e: unknown) => console.warn('cleanup failed', e))
  await deleteUser(user)
}
