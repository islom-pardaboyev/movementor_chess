import { MAX_IMAGE_BYTES } from '../../../shared/news/rules.ts'

const MAX_SIDE = 1280

export async function toWebp(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode().catch(() => {
      throw new Error("This browser can't read that file. Try a JPEG or PNG.")
    })
    const w = img.naturalWidth || MAX_SIDE
    const h = img.naturalHeight || (MAX_SIDE * 9) / 16
    for (const [side, quality] of [
      [MAX_SIDE, 0.85],
      [MAX_SIDE, 0.7],
      [960, 0.7],
      [640, 0.6],
    ] as const) {
      const scale = Math.min(1, side / Math.max(w, h))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(w * scale))
      canvas.height = Math.max(1, Math.round(h * scale))
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', quality))
      if (blob?.type !== 'image/webp') throw new Error("This browser can't create WebP. Use Chrome.")
      if (blob.size <= MAX_IMAGE_BYTES) return blob
    }
    throw new Error('The image is too large. Choose a smaller one.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
