import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { imageUrl, MAX_BODY, MAX_TITLE, NEWS_LANGS, parseDraft } from '../../../shared/news/rules.ts'
import type { NewsDraft, NewsItem, NewsLang } from '../../../shared/news/types.ts'
import { toWebp } from '../../features/admin/toWebp.ts'
import { useNewsAdmin } from '../../features/admin/useNewsAdmin.ts'
import '../../features/messages/messages.css'
import './news.css'
import { AdminSkeleton } from './AdminSkeleton.tsx'
import { collapseAway } from '../../features/admin/collapse.ts'
import { HoldButton } from '../../features/admin/HoldButton.tsx'

const NAMES: Record<NewsLang, string> = { uz: 'Uzbek', en: 'English', ru: 'Russian' }
const blank = () => ({ uz: '', en: '', ru: '' })
const emptyForm = (): NewsDraft => ({ title: blank(), text: blank(), important: false, link: '', image: null })
const date = (at: number) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(at)

export function News({ version }: { version: number }) {
  const { status, items, act, upload } = useNewsAdmin(version)
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const draft = parseDraft(form)
  const [picked, setPicked] = useState<{ blob: Blob; url: string } | null>(null)
  useEffect(
    () => () => {
      if (picked) URL.revokeObjectURL(picked.url)
    },
    [picked],
  )
  const preview = picked?.url ?? (form.image ? imageUrl(form.image) : null)

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    try {
      const blob = await toWebp(file)
      setPicked({ blob, url: URL.createObjectURL(blob) })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't read the image.")
    }
  }
  const dropImage = () => {
    setPicked(null)
    setForm((f) => ({ ...f, image: null }))
  }

  const reset = () => {
    setForm(emptyForm())
    setPicked(null)
    setEditing(null)
    setError('')
  }
  const edit = ({ id, title, text, important, link, image }: NewsItem) => {
    setForm({ title, text, important, link: link ?? '', image: image ?? null })
    setPicked(null)
    setEditing(id)
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!draft) return
    setBusy(true)
    const image = picked ? await upload(picked.blob) : draft.image
    if (picked && !image) {
      setBusy(false)
      return setError("Couldn't upload the image. Try again.")
    }
    const next = { ...draft, image }
    const ok = await act(editing ? { action: 'update', id: editing, draft: next } : { action: 'create', draft: next })
    setBusy(false)
    if (ok) reset()
    else setError("Couldn't save. Try again.")
  }
  async function remove(item: NewsItem, row: HTMLElement) {
    const ok = await collapseAway(row, () => act({ action: 'remove', id: item.id }))
    if (!ok) setError("Couldn't delete. Try again.")
    else if (editing === item.id) reset()
  }
  const set = (field: 'title' | 'text', lang: NewsLang, value: string) =>
    setForm((f) => ({ ...f, [field]: { ...f[field], [lang]: value } }))

  return (
    <>
      <div>
        <h1>News</h1>
        <p className="adm-muted">Signed-in users see this under Messages → News.</p>
      </div>
      <form className="adm-card adm-news-form" onSubmit={(e) => void submit(e)}>
        <h2>{editing ? 'Edit news' : 'New announcement'}</h2>
        <div className="adm-news-langs">
          {NEWS_LANGS.map((l) => (
            <fieldset key={l}>
              <legend>{NAMES[l]}</legend>
              <input
                className="adm-input"
                aria-label={`${NAMES[l]} title`}
                placeholder="Title"
                maxLength={MAX_TITLE}
                value={form.title[l]}
                onChange={(e) => set('title', l, e.target.value)}
              />
              <textarea
                className="adm-input"
                aria-label={`${NAMES[l]} text`}
                placeholder="Text"
                rows={5}
                maxLength={MAX_BODY}
                value={form.text[l]}
                onChange={(e) => set('text', l, e.target.value)}
              />
            </fieldset>
          ))}
        </div>
        <div className="adm-news-image">
          {preview && <img src={preview} alt="" />}
          <label className="adm-btn adm-btn--quiet">
            {preview ? 'Change image' : 'Upload image'}
            <input type="file" accept="image/*" className="visually-hidden" onChange={(e) => void pick(e)} />
          </label>
          {preview && (
            <button type="button" className="adm-btn adm-btn--quiet" onClick={dropImage}>
              Remove image
            </button>
          )}
        </div>
        <input
          className="adm-input"
          aria-label="Button link (optional)"
          placeholder="Button link (optional): /train or https://t.me/your_bot"
          value={form.link ?? ''}
          onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
        />
        <label className="adm-news-check">
          <input
            type="checkbox"
            checked={form.important}
            onChange={(e) => setForm((f) => ({ ...f, important: e.target.checked }))}
          />
          Important: also show a one-time card
        </label>
        {!draft && <p className="adm-muted adm-small">Fill in the title and text in all three languages.</p>}
        {error && (
          <p className="adm-alert" role="alert">
            {error}
          </p>
        )}
        <div className="adm-news-actions">
          <button type="submit" className="adm-btn" disabled={busy || !draft}>
            {editing ? 'Save changes' : 'Publish'}
          </button>
          {editing && (
            <button type="button" className="adm-btn adm-btn--quiet" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="adm-card">
        <h2>Published</h2>
        {status === 'loading' && <AdminSkeleton rows={3} height={56} />}
        {status === 'error' && <p className="adm-alert">Couldn&apos;t load the news.</p>}
        {status === 'ready' && !items.length && <p className="adm-muted">Nothing published yet.</p>}
        <ul className="adm-news-list">
          {items.map((i) => (
            <li key={i.id}>
              <div>
                <b>{i.title.en}</b>
                <span className="adm-muted adm-small">
                  {date(i.at)}
                  {i.important ? ' · Important' : ''}
                </span>
              </div>
              <button type="button" className="adm-btn adm-btn--quiet" onClick={() => edit(i)}>
                Edit
              </button>
              <HoldButton
                className="adm-btn adm-btn--quiet"
                question={`Delete "${i.title.en}"? Users will no longer see it.`}
                onConfirm={(button) => void remove(i, button.closest('li')!)}
              >
                Hold to delete
              </HoldButton>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
