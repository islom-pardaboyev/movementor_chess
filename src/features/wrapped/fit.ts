const WIDTHS: Record<string, string> = {
  '22': ' ',
  '26': "'",
  '30': '’.,',
  '32': 'ijl:í',
  '36': 'I!',
  '40': '-',
  '44': 'f',
  '45': 'г',
  '46': 'rt',
  '48': '1',
  '50': '–',
  '52': 'т',
  '53': 'z?',
  '54': 'sşГз',
  '55': 'cJçсэ',
  '57': 'L_',
  '58': '7',
  '59': 'vTZ35Тя',
  '60': 'aF24áав',
  '61': 'eéечьё',
  '62': 'gy8ğу',
  '63': 'kк',
  '64': 'o9öóЗбо',
  '65': 'ES6+−ŞЕЁ',
  '66': 'u#úл',
  '67': 'xBPYБВРЬх',
  '68': 'bdhnpqийнпр',
  '69': '0У',
  '70': 'CRÇСЭЯъ',
  '71': 'XХ',
  '72': 'V',
  '73': 'Чд',
  '74': 'D',
  '75': 'AGĞА',
  '76': 'KКмц',
  '77': 'U',
  '78': 'Л',
  '79': 'HНПЪ',
  '80': 'NИЙ',
  '82': 'OQÖО',
  '83': 'ф',
  '84': 'Ц',
  '86': 'wД',
  '90': 'жы',
  '92': 'Ф',
  '94': 'ю',
  '95': 'MМш',
  '101': 'm',
  '102': 'Ы',
  '104': 'щ',
  '105': 'W%',
  '106': 'Ж',
  '114': 'Ш',
  '116': 'Ю',
  '120': 'Щ',
}

const FALLBACK = 0.68
const TRACKING = 0.03
const SPACE = 0.22
const LEADING = 1.02

const advance = new Map(Object.entries(WIDTHS).flatMap(([w, chars]) => [...chars].map((c) => [c, +w / 100] as const)))

const widthOf = (c: string) => (/\s/.test(c) ? SPACE : (advance.get(c) ?? FALLBACK))
const textWidth = (text: string) => [...text].reduce((w, c) => w + widthOf(c) - TRACKING, 0)

export const fit = (text: string, width: number, max: number, min = 9) =>
  Math.max(min, Math.min(max, Math.floor((width / textWidth(text)) * 10) / 10))

export function fitLines(text: string, width: number, max: number, min: number, lines: number, height = Infinity) {
  const words = text.split(' ').map(textWidth)
  for (let size = max; size > min; size -= 0.5) {
    if (words.some((w) => w * size > width)) continue
    let used = 1
    let x = 0
    for (const w of words) {
      const next = x + (x ? SPACE * size : 0) + w * size
      if (x && next > width) {
        used++
        x = w * size
      } else x = next
    }
    if (used <= lines && used * size * LEADING <= height) return size
  }
  return min
}

export function fitName(name: string, width: number, max: number, small: number): { rows: string[]; size: number } {
  const one = fit(name, width, max, 1)
  if (one >= small || name.length < 12) return { rows: [name], size: one }
  const mid = name.length / 2
  const cuts = [...name].flatMap((c, i) => (/[_-]/.test(c) ? [i + 1] : []))
  const cut = cuts.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0] ?? Math.ceil(mid)
  const rows = [name.slice(0, cut), name.slice(cut)].filter(Boolean)
  return { rows, size: Math.min(...rows.map((r) => fit(r, width, max, 1))) }
}
