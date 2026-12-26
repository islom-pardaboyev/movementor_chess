const UZ_MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek']

export function shortDate(at: number, lang: string, now = Date.now()) {
  const date = new Date(at)
  const year = date.getFullYear() !== new Date(now).getFullYear()
  if (lang === 'uz') return `${date.getDate()}-${UZ_MONTHS[date.getMonth()]}${year ? ` ${date.getFullYear()}` : ''}`
  return new Intl.DateTimeFormat(lang, {
    day: 'numeric',
    month: 'short',
    ...(year && { year: 'numeric' }),
  }).format(at)
}

export const clockTime = (at: number, lang: string) =>
  new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', hour12: false }).format(at)
