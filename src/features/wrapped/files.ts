const REVOKE_MS = 4000
const UTF8_FLAG = 0x0800
const DATE_1980 = 0x5c21

export function saveFile(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), REVOKE_MS)
}

export const canShareFiles = (files: File[]) => !!navigator.canShare?.({ files })

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff
  for (const b of bytes) c = CRC[(c ^ b) & 255]! ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

export async function zipOf(files: File[]): Promise<Blob> {
  const parts: BlobPart[] = []
  const index: BlobPart[] = []
  let offset = 0
  let indexSize = 0
  for (const file of files) {
    const data = new Uint8Array(await file.arrayBuffer())
    const name = new TextEncoder().encode(file.name)
    const sum = crc32(data)
    const entry = (signature: number, size: number, at: number) => {
      const v = new DataView(new ArrayBuffer(size))
      v.setUint32(0, signature, true)
      for (let i = 4; i < at; i += 2) v.setUint16(i, 20, true)
      v.setUint16(at, UTF8_FLAG, true)
      v.setUint16(at + 6, DATE_1980, true)
      v.setUint32(at + 8, sum, true)
      v.setUint32(at + 12, data.length, true)
      v.setUint32(at + 16, data.length, true)
      v.setUint16(at + 20, name.length, true)
      return v
    }
    const local = entry(0x04034b50, 30, 6)
    const central = entry(0x02014b50, 46, 8)
    central.setUint32(42, offset, true)
    parts.push(local.buffer, name, data)
    index.push(central.buffer, name)
    offset += 30 + name.length + data.length
    indexSize += 46 + name.length
  }
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, indexSize, true)
  end.setUint32(16, offset, true)
  return new Blob([...parts, ...index, end.buffer], { type: 'application/zip' })
}
