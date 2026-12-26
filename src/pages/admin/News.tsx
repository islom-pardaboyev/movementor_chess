import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { imageUrl, MAX_BODY, MAX_TITLE, NEWS_LANGS, parseDraft } from '../../../shared/news/rules.ts'
import type { NewsDraft, NewsItem, NewsLang } from '../../../shared/news/types.ts'
import { toWebp } from '../../features/admin/toWebp.ts'
import { useNewsAdmin } from '../../features/admin/useNewsAdmin.ts'
import { Switch } from '../../components/Switch.tsx'
import { NewsArticle } from '../../features/news/NewsArticle.tsx'
import { en } from '../../i18n/en.ts'
import { ru } from '../../i18n/ru.ts'
import { uz } from '../../i18n/uz.ts'
import '../../features/messages/messages.css'
import './news.css'
import { AdminSkeleton } from './AdminSkeleton.tsx'
import { collapseAway } from '../../features/admin/collapse.ts'
import { HoldButton } from '../../features/admin/HoldButton.tsx'

const NAMES: Record<NewsLang, string> = { uz: 'Uzbek', en: 'English', ru: 'Russian' }
const DICTS = { uz, en, ru }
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
  const [lang, setLang] = useState<NewsLang>('uz')
  const [now] = useState(() => Date.now())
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

  const filled = (l: NewsLang) => form.title[l].trim() !== '' && form.text[l].trim() !== ''
  const shownAt = (editing && items.find((i) => i.id === editing)?.at) || now

  return (
    <>
      <div>
        <h1>News</h1>
        <p className="adm-muted">Signed-in users see this under Messages, News.</p>
      </div>
      <div className="adm-news-cols">
        <form className="adm-card adm-news-form" onSubmit={(e) => void submit(e)}>
          <h2>{editing ? 'Edit news' : 'New announcement'}</h2>
          <div className="adm-switch adm-news-langs" role="group" aria-label="Language">
            {NEWS_LANGS.map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
                {NAMES[l]}
                <i className={filled(l) ? 'full' : undefined} aria-label={filled(l) ? 'filled' : 'empty'} role="img" />
              </button>
            ))}
          </div>
          <label className="adm-news-field">
            <span>
              Title
              <small>
                {form.title[lang].length} / {MAX_TITLE}
              </small>
            </span>
            <input
              className="adm-input"
              maxLength={MAX_TITLE}
              value={form.title[lang]}
              onChange={(e) => set('title', lang, e.target.value)}
            />
          </label>
          <label className="adm-news-field">
            <span>
              Text
              <small>
                {form.text[lang].length} / {MAX_BODY}
              </small>
            </span>
            <textarea
              className="adm-input"
              rows={6}
              maxLength={MAX_BODY}
              value={form.text[lang]}
              onChange={(e) => set('text', lang, e.target.value)}
            />
          </label>
          <div className="adm-news-pair">
            <label className="adm-news-field">
              <span>
                <span>
                  Button link <em>optional</em>
                </span>
              </span>
              <input
                className="adm-input"
                placeholder="/train or https://…"
                value={form.link ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
              />
            </label>
            <div className="adm-news-field">
              <span>
                <span>
                  Image <em>optional</em>
                </span>
              </span>
              <div className="adm-news-image">
                <label className="adm-btn adm-btn--quiet">
                  {preview ? 'Change image' : 'Upload image'}
                  <input type="file" accept="image/*" className="visually-hidden" onChange={(e) => void pick(e)} />
                </label>
                {preview && (
                  <button type="button" className="adm-btn adm-btn--quiet" onClick={dropImage}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="adm-news-check">
            <span>
              <b>Important</b>
              <small>Also show a one-time card to everyone.</small>
            </span>
            <Switch
              on={form.important}
              label="Important"
              onChange={(important) => setForm((f) => ({ ...f, important }))}
            />
          </div>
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
            {!draft && <p className="adm-muted adm-small">Fill in the title and text in all three languages.</p>}
          </div>
        </form>
        <div className="adm-news-preview">
          <h2>What users will see</h2>
          <div inert>
            <NewsArticle
              at={shownAt}
              lang={lang}
              title={form.title[lang] || 'Title'}
              text={form.text[lang] || 'Text'}
              image={preview}
              link={form.link || null}
              important={form.important}
              labels={DICTS[lang].messages.news}
            />
          </div>
        </div>
      </div>

      <section className="adm-card adm-table">
        <h2 className="adm-pad">Published</h2>
        {status === 'loading' && <AdminSkeleton rows={3} height={56} />}
        {status === 'error' && <p className="adm-alert">Couldn&apos;t load the news.</p>}
        {status === 'ready' && !items.length && <p className="adm-empty">Nothing published yet.</p>}
        <ul className="adm-news-list">
          {items.map((i) => (
            <li key={i.id}>
              <div>
                <b>{i.title.en}</b>
                <span className="adm-muted adm-small">
                  {date(i.at)}
                  {i.important ? ', important' : ''}
                </span>
              </div>
              <button type="button" className="adm-btn adm-btn--quiet adm-btn--sm" onClick={() => edit(i)}>
                Edit
              </button>
              <HoldButton
                className="adm-btn adm-btn--quiet adm-btn--sm"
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
