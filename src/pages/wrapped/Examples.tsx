import { SAMPLE } from '../../features/wrapped/sample.ts'
import type { CardId } from '../../features/wrapped/types.ts'
import type { Lang } from '../../i18n/context.ts'
import { wrappedTexts } from '../../i18n/wrapped/index.ts'
import { Card } from './cards/Card.tsx'

const STEPS: CardId[] = ['nemesis', 'brilliant', 'legend']

export function Examples({ lang }: { lang: Lang }) {
  return (
    <div className="wr-steps" role="img" aria-label={wrappedTexts[lang].entry.example}>
      {STEPS.map((id, i) => (
        <div key={id} className={`wr-steps__c wr-steps__c--${i}`} aria-hidden="true">
          <Card id={id} d={SAMPLE} lang={lang} />
        </div>
      ))}
    </div>
  )
}
