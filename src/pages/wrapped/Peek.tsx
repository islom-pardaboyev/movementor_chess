import './cards/cards.css'
import './wrapped.css'
import type { Lang } from '../../i18n/context.ts'
import { Examples } from './Examples.tsx'

export const Peek = ({ lang }: { lang: Lang }) => (
  <div className="wr">
    <Examples lang={lang} />
  </div>
)
