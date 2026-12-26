import { BrandMark, BrandName } from '../../components/BrandMark.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import { useT } from '../../i18n/index.tsx'
import { CRASH_NOTE_KEY } from '../feedback/types.ts'
import { SystemPage } from './SystemPage.tsx'

const SCENE = { fen: 'rnbqkbnr/pppppppp/8/8/4K3/8/PPPPPPPP/RNBQ1BNR', fallen: 'e4', marked: ['e4'] }

export function CrashPage({ detail }: { detail: string }) {
  const { t: T } = useT()
  const C = T.crash
  return (
    <div role="alert">
      <SystemPage
        brand={
          <a className="sys-brand" href="/">
            <BrandMark className="brand-mark" />
            <BrandName className="brand-name" />
          </a>
        }
        scene={SCENE}
        title={C.title}
        text={C.text}
      >
        <p className="sys-note">
          {C.detail} <code className="sys-code">{detail}</code>
        </p>
        <div className="sys-actions">
          <button type="button" className="ed-btn ed-btn--primary" onClick={() => window.location.reload()}>
            <LineIcon name="refresh" size={20} />
            {C.reload}
          </button>
          <a
            className="ed-btn ed-btn--secondary"
            href="/messages?feedback=bug"
            onClick={() =>
              sessionStorage.setItem(
                CRASH_NOTE_KEY,
                `${window.location.pathname}
${detail}`,
              )
            }
          >
            {T.feedback.open}
          </a>
        </div>
      </SystemPage>
    </div>
  )
}
