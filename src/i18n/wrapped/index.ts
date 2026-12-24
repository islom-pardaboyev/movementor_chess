import type { Lang } from '../context.ts'
import { wrappedEn, type WrappedDict } from './en.ts'
import { wrappedRu } from './ru.ts'
import { wrappedUz } from './uz.ts'

export type { WrappedDict }
export const wrappedTexts: Record<Lang, WrappedDict> = { uz: wrappedUz, en: wrappedEn, ru: wrappedRu }
