import type { ReactNode } from 'react'
import { fitLines, fitName } from '../../../features/wrapped/fit.ts'
import { San } from './Art.tsx'
import { Emblem } from './Emblem.tsx'
import { Head, sized, vars, type CardProps } from './parts.tsx'

export function LegendCard({ d, t }: CardProps) {
  const { id, value } = d.legend!
  const name = t.legend.names[id]
  return (
    <>
      <Head grade="best">{t.legend.label}</Head>
      <div className="wr-tile">
        <Emblem id={id} className="wr-emblem" />
      </div>
      <div className="wr-grp wr-grp--end">
        <p className="wr-leg__p">{t.legend.before}</p>
        <h2 className="wr-leg__n" style={sized(fitLines(name, 312, 46, 22, 2))}>
          {name}
        </h2>
        {t.legend.after && <p className="wr-leg__p">{t.legend.after}</p>}
        <p className="wr-say">{t.legend.why[id](value)}</p>
      </div>
    </>
  )
}

interface Tile {
  key: string
  look?: string
  label: string
  value: ReactNode
  size: number
  note?: ReactNode
  art?: ReactNode
}

const LONG_NAME = 24
const TILE_ROOM = 64
const Rows = ({ rows }: { rows: string[] }) => rows.map((r, i) => <span key={i}>{r}</span>)

function tilesOf({ d, t }: CardProps): Tile[] {
  const s = t.summary
  const tiles: Tile[] = [
    {
      key: 'games',
      label: s.games,
      value: t.num(d.games.total),
      size: 38,
      note: `${t.num(d.games.win)} ${t.wins(d.games.win)}`,
    },
  ]
  if (d.rating) {
    const diff = d.rating.now - d.rating.start
    const value = `${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff)}`
    tiles.push({ key: 'rating', label: s.rating, value, size: 38, note: `${t.modes[d.rating.mode]}, ${d.rating.now}` })
  }
  const top = [d.white, d.black].filter((o) => o !== null).sort((a, b) => b.games - a.games)[0]
  if (top) {
    const name = t.openings.names[top.name] ?? top.name
    const long = name.length > LONG_NAME
    const size = fitLines(name, 130, 22, 11.5, long ? 4 : 2, TILE_ROOM)
    tiles.push({ key: 'opening', label: s.opening, value: name, size, note: !long && t.openings.percent(top.win) })
  }
  if (d.nemesis) {
    const { rows, size } = fitName(d.nemesis.name, 130, 22, 12.5)
    const note = `${d.nemesis.win} : ${d.nemesis.loss}`
    tiles.push({ key: 'nemesis', look: 'nem', label: s.nemesis, value: <Rows rows={rows} />, size, note })
  }
  if (d.brilliant.status === 'ready') {
    const value = (
      <>
        <San san={d.brilliant.move.san} />
        !!
      </>
    )
    tiles.push({ key: 'brilliant', look: 'brl', label: s.brilliant, value, size: 32 })
  } else if (d.quiet.kind !== 'games') {
    tiles.push({ key: 'quiet', label: t.quiet.label[d.quiet.kind], value: t.num(d.quiet.n), size: 32 })
  }
  if (d.legend) {
    const name = t.legend.names[d.legend.id]
    const art = <Emblem id={d.legend.id} className="wr-st__e" />
    tiles.push({ key: 'legend', look: 'leg', label: s.legend, value: name, size: fitLines(name, 124, 22, 13, 2), art })
  }
  return tiles
}

export function Summary({ d, t }: CardProps) {
  const name = fitName(d.user, 214, 30, 17)
  const tiles = tilesOf({ d, t })
  const odd = tiles.length % 2 === 1
  return (
    <>
      <div className="wr-sum__h">
        <h2 style={sized(name.size)}>
          <Rows rows={name.rows} />
        </h2>
        <span className="wr-sum__y">{d.year}</span>
      </div>
      <div className="wr-sum__b">
        {tiles.map((tile, i) => {
          const wide = odd && i === 0
          const k = odd ? i + 1 : i
          const dark = !wide && (Math.floor(k / 2) + k) % 2 === 1
          const look = `${wide ? ' wr-st--w' : ''}${tile.look ? ` wr-st--${tile.look}` : ''}`
          return (
            <div key={tile.key} className={`wr-st wr-st--${dark ? 'd' : 'l'}${look}`} style={vars({ '--i': i })}>
              <span className="wr-st__l">{tile.label}</span>
              <b className="wr-st__v" style={sized(tile.size)}>
                {tile.value}
              </b>
              {tile.note && <span className="wr-st__x">{tile.note}</span>}
              {tile.art}
            </div>
          )
        })}
      </div>
    </>
  )
}
