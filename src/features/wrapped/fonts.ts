import geologicaCyrillic from '@fontsource-variable/geologica/files/geologica-cyrillic-wght-normal.woff2?url'
import geologicaExt from '@fontsource-variable/geologica/files/geologica-latin-ext-wght-normal.woff2?url'
import geologicaLatin from '@fontsource-variable/geologica/files/geologica-latin-wght-normal.woff2?url'
import manropeCyrillic from '@fontsource-variable/manrope/files/manrope-cyrillic-wght-normal.woff2?url'
import manropeExt from '@fontsource-variable/manrope/files/manrope-latin-ext-wght-normal.woff2?url'
import manropeLatin from '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url'
import nunitoLatin from '@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2?url'

type Subset = 'latin' | 'ext' | 'cyrillic'
export interface FontFile {
  family: string
  subset: Subset
  url: string
  data?: string
}

const FILES: FontFile[] = [
  { family: 'Geologica Variable', subset: 'latin', url: geologicaLatin },
  { family: 'Geologica Variable', subset: 'ext', url: geologicaExt },
  { family: 'Geologica Variable', subset: 'cyrillic', url: geologicaCyrillic },
  { family: 'Manrope Variable', subset: 'latin', url: manropeLatin },
  { family: 'Manrope Variable', subset: 'ext', url: manropeExt },
  { family: 'Manrope Variable', subset: 'cyrillic', url: manropeCyrillic },
  { family: 'Nunito Variable', subset: 'latin', url: nunitoLatin },
]
const RANGES: Record<Subset, string> = {
  latin: '',
  ext: 'unicode-range:U+0100-02BA,U+1E00-1E9F;',
  cyrillic: 'unicode-range:U+0301,U+0400-045F;',
}
export const PROBES: Record<Subset, string> = { latin: 'M', ext: 'ş', cyrillic: 'ж' }

async function toDataUrl(url: string): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`font ${res.status}`)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, 'data:font/woff2;base64,'))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function loadFonts(text: string): Promise<FontFile[]> {
  const needed: Record<Subset, boolean> = {
    latin: true,
    ext: /[\u0100-\u02ba\u1e00-\u1e9f]/.test(text),
    cyrillic: /[\u0400-\u045f]/.test(text),
  }
  const files = FILES.filter((f) => needed[f.subset])
  const sample = files.map((f) => document.fonts.load(`800 40px "${f.family}"`, PROBES[f.subset]))
  await Promise.all([...sample, ...files.map(async (f) => (f.data ??= await toDataUrl(f.url)))])
  return files
}

export const fontRules = (files: FontFile[]) =>
  files
    .map(
      (f) =>
        `@font-face{font-family:"${f.family}";font-weight:100 1000;font-display:block;${RANGES[f.subset]}src:url(${f.data}) format("woff2")}`,
    )
    .join('')
