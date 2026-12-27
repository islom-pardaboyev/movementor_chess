import { useT } from '../../i18n/index.tsx'

export function usePageName(page: string) {
  const { t: T } = useT()
  const F = T.feedback
  const names: Record<string, string> = {
    '': T.nav.home,
    games: T.nav.games,
    review: F.pages.review,
    train: T.nav.train,
    messages: T.nav.messages,
    wrapped: T.nav.wrapped,
    account: F.pages.account,
  }
  const parts = page.split('/').filter((p) => p !== 'en' && p !== 'ru')
  return names[parts[1] ?? ''] ?? F.pages.other
}
