import { flatTones, toneColor, type FlatLayer } from './flat.ts'

interface Props {
  layers: FlatLayer[]
  color: 'w' | 'b'
  finish: string
  colors: string[]
}

export function FlatPiece({ layers, color, finish, colors }: Props) {
  const tones = flatTones(finish, color, colors)
  return (
    <svg viewBox="4.35 2.6 51.3 51.3" className="piece" aria-hidden="true" focusable="false">
      <path d={layers[0]!.d} fill={tones.outline} stroke={tones.outline} strokeWidth="2" strokeLinejoin="round" />
      {layers.map(({ d, tone, line }, i) => {
        if (line) return <path key={i} d={d} fill="none" stroke={tones.line} strokeWidth={line} strokeLinecap="round" />
        const fill = toneColor(tones, tone)
        const seam = typeof tone === 'number' ? { stroke: fill, strokeWidth: 0.22 } : {}
        return <path key={i} d={d} fill={fill} {...seam} />
      })}
    </svg>
  )
}
