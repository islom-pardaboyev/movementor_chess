import type { Appearance, AppearanceChoice } from './types.ts'

export const APPEARANCE_KEY = 'etyud:appearance'
export const PAGE_COLOR: Record<Appearance, string> = { dark: '#222129', light: '#ffffff' }

export function parseAppearance(value: string | null, deviceDark: boolean): AppearanceChoice {
  const [choice, device] = (value ?? '').split(':')
  return (choice === 'light' || choice === 'dark') && device === (deviceDark ? 'dark' : 'light') ? choice : 'system'
}
export const storeAppearance = (choice: AppearanceChoice, deviceDark: boolean) =>
  choice === 'system' ? choice : `${choice}:${deviceDark ? 'dark' : 'light'}`
export const resolveAppearance = (choice: AppearanceChoice, deviceDark: boolean): Appearance =>
  choice === 'system' ? (deviceDark ? 'dark' : 'light') : choice
