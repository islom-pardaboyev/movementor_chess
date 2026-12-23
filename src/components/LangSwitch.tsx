import { Dropdown } from './Dropdown.tsx'
import { Seg } from '../motion/Seg.tsx'
import { LANGS, dictionaries, useT } from '../i18n/index.tsx'
import { LANG_SHORT } from '../i18n/urls.ts'

export function LangSwitch() {
  const { lang, setLang, t } = useT()
  return (
    <>
      <Seg className="lang" role="group" aria-label={t.langLabel}>
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            className={l === lang ? 'on' : ''}
            aria-pressed={l === lang}
            lang={l}
            title={dictionaries[l].langName}
            onClick={() => setLang(l)}
          >
            {LANG_SHORT[l]}
          </button>
        ))}
      </Seg>
      <Dropdown
        className="lang-select"
        label={t.langLabel}
        value={lang}
        options={LANGS.map((l) => ({ value: l, label: dictionaries[l].langName, short: LANG_SHORT[l], lang: l }))}
        onChange={setLang}
      />
    </>
  )
}
