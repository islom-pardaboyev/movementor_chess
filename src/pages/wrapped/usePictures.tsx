import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { canShareFiles, saveFile, zipOf } from '../../features/wrapped/files.ts'
import type { CardId, WrappedData } from '../../features/wrapped/types.ts'
import type { Lang } from '../../i18n/context.ts'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { WRAPPED_LINK } from '../../features/wrapped/config.ts'
import { allPictures, pictureOf } from './picture.tsx'

const NOTE_MS = 2400
const LINK_MS = 5000

export interface Pictures {
  busy: boolean
  note: ReactNode
  make: (id: CardId) => Promise<File>
  saveOne: (id: CardId) => void
  shareOne: (id: CardId) => void
  saveAll: () => void
  copyLink: () => void
}

interface Note {
  text: string
  files?: File[]
}

const touch = () => window.matchMedia('(pointer: coarse)').matches
const aborted = (e: unknown) => (e as Error)?.name === 'AbortError'

export function usePictures(d: WrappedData, lang: Lang, t: WrappedDict): Pictures {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<Note | null>(null)
  const timer = useRef(0)
  const made = useRef<{ key: string; file: Promise<File> } | null>(null)

  const say = useCallback((next: Note | null, ms = NOTE_MS) => {
    clearTimeout(timer.current)
    setNote(next)
    if (next && ms) timer.current = window.setTimeout(() => setNote(null), ms)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const make = useCallback(
    (id: CardId) => {
      const key = `${id} ${lang} ${d.brilliant.status}`
      if (made.current?.key !== key) {
        const file = pictureOf(id, d, lang)
        made.current = { key, file }
        file.catch(() => {
          if (made.current?.file === file) made.current = null
        })
      }
      return made.current!.file
    },
    [d, lang],
  )

  const run = async (work: () => Promise<Note | null>, keep = false) => {
    setBusy(true)
    say({ text: t.ui.making }, 0)
    try {
      say(await work(), keep ? 0 : NOTE_MS)
    } catch (e) {
      if (!aborted(e)) console.error(e)
      say(aborted(e) ? null : { text: t.ui.fail })
    } finally {
      setBusy(false)
    }
  }

  const save = async (id: CardId) => {
    const file = await make(id)
    saveFile(file, file.name)
    return { text: t.ui.saved }
  }

  const shareFiles = async (files: File[]) => {
    try {
      await navigator.share({ files })
      say(null)
    } catch (e) {
      if (!aborted(e)) say({ text: t.ui.fail })
    }
  }

  return {
    busy,
    make,
    note: note && (
      <div className="wr-toast wr-toast--plain wr-note" role="status">
        <span>{note.text}</span>
        {note.files && (
          <button type="button" onClick={() => void shareFiles(note.files!)}>
            {t.ui.share}
          </button>
        )}
      </div>
    ),
    saveOne: (id) => void run(() => save(id)),
    shareOne: (id) =>
      void run(async () => {
        const file = await make(id)
        if (!canShareFiles([file])) return save(id)
        await navigator.share({ files: [file], text: WRAPPED_LINK })
        return null
      }),
    saveAll: () => {
      const bySheet = touch()
      void run(async () => {
        const files = await allPictures(d, lang)
        if (bySheet && canShareFiles(files)) return { text: t.ui.ready, files }
        saveFile(await zipOf(files), `movementor-wrapped-${d.year}-${d.user}.zip`)
        return { text: t.ui.savedAll }
      }, bySheet)
    },
    copyLink: () => {
      navigator.clipboard.writeText(`https://${WRAPPED_LINK}`).then(
        () => say({ text: t.ui.copied }),
        () => say({ text: WRAPPED_LINK }, LINK_MS),
      )
    },
  }
}
