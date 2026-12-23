import { growFromPress } from '../motion/motion.ts'
import { useEffect, useRef, useState } from 'react'
import type { GameInfo } from '../analysis/types.ts'
import { useT } from '../i18n/index.tsx'
import { parsePgn } from '../lib/pgn.ts'
import { Icon } from './Icons.tsx'
import './PgnDialog.css'

export function PgnDialog({ onClose, onGame }: { onClose: () => void; onGame: (g: GameInfo) => void }) {
  const { t: T } = useT()
  const t = T.games.pgn
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [file, setFile] = useState('')
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    d?.showModal()
    if (d) growFromPress(d)
    return () => d?.close()
  }, [])

  function submit(raw: string) {
    const r = parsePgn(raw)
    if (!r.ok) return setError(r.reason === 'empty' ? t.empty : r.reason === 'noMoves' ? t.noMoves : t.bad)
    onGame(r.game)
  }

  async function onFile(f: File | undefined) {
    if (!f) return
    try {
      setText(await f.text())
      setFile(f.name)
      setError('')
    } catch {
      setError(t.fileError)
    }
  }

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="pgn-title"
      onClose={() => {
        if (!ref.current?.open) onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        void onFile(e.dataTransfer.files[0])
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit(text)
        }}
      >
        <div className="modal-head">
          <h2 id="pgn-title">{t.title}</h2>
          <button type="button" className="icon-btn" aria-label={T.theme.close} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <label className="ed-field__label pgn-label" htmlFor="pgn-text">
          {T.ui.games.paste}
        </label>
        <textarea
          id="pgn-text"
          className="pgn-text"
          rows={8}
          value={text}
          placeholder={t.placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? 'pgn-err' : 'pgn-hint'}
          onChange={(e) => {
            setText(e.target.value)
            setError('')
          }}
          spellCheck={false}
        />
        <p className="ed-field__hint pgn-hint" id="pgn-hint">
          {file || T.ui.games.pgnHint}
        </p>
        {error && (
          <p className="notice error" id="pgn-err" role="alert">
            {error}
          </p>
        )}
        <div className="pgn-actions">
          <label className="ed-btn ed-btn--secondary pgn-file">
            <Icon name="upload" size={18} />
            {T.ui.games.pickFile}
            <input
              type="file"
              accept=".pgn,.txt,text/plain"
              className="sr-only"
              onChange={(e) => void onFile(e.target.files?.[0])}
            />
          </label>
          <button type="submit" className="ed-btn ed-btn--primary">
            {T.ui.games.go}
          </button>
        </div>
      </form>
    </dialog>
  )
}
