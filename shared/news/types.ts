export type NewsLang = 'uz' | 'en' | 'ru'
export type NewsText = Record<NewsLang, string>

export interface NewsDraft {
  title: NewsText
  text: NewsText
  important: boolean
  link: string | null
  image: string | null
}

export interface NewsItem extends NewsDraft {
  id: string
  at: number
}

export interface NewsList {
  items: NewsItem[]
}

export type NewsAction =
  | { action: 'create'; draft: NewsDraft }
  | { action: 'update'; id: string; draft: NewsDraft }
  | { action: 'remove'; id: string }
