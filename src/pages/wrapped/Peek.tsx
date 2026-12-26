import './cards/scene.css'
import { SAMPLE } from '../../features/wrapped/sample.ts'
import type { Lang } from '../../i18n/context.ts'
import { wrappedTexts } from '../../i18n/wrapped/index.ts'
import { Card } from './cards/Card.tsx'

export const Peek = ({ lang }: { lang: Lang }) => (
  <div className="ws-duo" role="img" aria-label={wrappedTexts[lang].entry.example}>
    <div className="ws-d1" aria-hidden="true">
      <Card id="style" d={SAMPLE} lang={lang} still />
    </div>
    <div className="ws-d2" aria-hidden="true">
      <Card id="piece" d={SAMPLE} lang={lang} still />
    </div>
  </div>
)
