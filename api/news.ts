import { requireAdmin } from '../server/admin-auth.ts'
import { accountOf, json } from '../server/http.ts'
import { changeNews, listNews, readImage, saveImage } from '../server/news-store.ts'
import { isImageId, isWebp, parseNewsAction } from '../shared/news/rules.ts'

async function image(id: string): Promise<Response> {
  const data = isImageId(id) ? await readImage(id) : null
  if (!data) return json({ error: 'not-found' }, 404)
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': 'image/webp',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    },
  })
}

export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams
  const id = params.get('image')
  if (id !== null) return image(id)
  if (params.get('admin') === '1') return (await requireAdmin(request)) ?? json(await listNews(true))
  return (await accountOf(request)) ? json(await listNews()) : json({ error: 'unauthorized' }, 401)
}

export async function POST(request: Request): Promise<Response> {
  const denied = await requireAdmin(request)
  if (denied) return denied
  const body = (await request.json().catch(() => null)) as { action?: unknown; data?: unknown } | null
  if (body?.action === 'image') {
    const data = Buffer.from(typeof body.data === 'string' ? body.data : '', 'base64')
    return isWebp(data) ? json({ id: await saveImage(data) }) : json({ error: 'bad-image' }, 400)
  }
  const action = parseNewsAction(body)
  if (!action) return json({ error: 'bad-request' }, 400)
  const result = await changeNews(action)
  return result === 'not-found' ? json({ error: result }, 404) : json(result)
}
