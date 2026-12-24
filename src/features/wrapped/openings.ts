const LAST_WORD = /^(Defense|Game|Opening|Gambit|Attack|System|Countergambit)$/
const SPELLING: [RegExp, string][] = [
  [/\bCaro Kann\b/, 'Caro-Kann'],
  [/\bSemi Slav\b/, 'Semi-Slav'],
  [/\bNimzo Indian\b/, 'Nimzo-Indian'],
  [/\bNimzowitsch Larsen\b/, 'Nimzo-Larsen'],
  [/\bGiuoco Piano Game\b/, 'Giuoco Piano'],
  [/\bQueens\b/, 'Queen’s'],
  [/\bKings\b/, 'King’s'],
  [/\bPetrovs\b/, 'Petrov’s'],
  [/\bAlekhines\b/, 'Alekhine’s'],
  [/\bBirds\b/, 'Bird’s'],
  [/\bOwens\b/, 'Owen’s'],
  [/\bBishops\b/, 'Bishop’s'],
  [/\bVan t Kruijs\b/, 'Van ’t Kruijs'],
]

export function familyOf(pgn: string): string {
  const slug = /\[ECOUrl "[^"]*\/openings\/([^"]+)"\]/.exec(pgn)?.[1]
  if (!slug || /^Undefined/i.test(slug)) return ''
  if (/London-System/.test(slug)) return 'London System'
  const words: string[] = []
  for (const w of slug.split('...')[0]!.split('-')) {
    if (/\d/.test(w) || /^(with|after)$/i.test(w)) break
    if (words.length && LAST_WORD.test(words[words.length - 1]!)) {
      if (/^(Accepted|Declined)$/.test(w)) words.push(w)
      break
    }
    words.push(w)
  }
  const name = words.join(' ').replace(/^Ruy Lopez Opening$/, 'Ruy Lopez')
  return SPELLING.reduce((s, [from, to]) => s.replace(from, to), name)
}
