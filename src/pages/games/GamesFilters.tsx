import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { Seg } from '../../motion/Seg.tsx'
import type { Filter, ResultFilter } from './types.ts'

interface Props {
  filter: Filter
  result: ResultFilter
  query: string
  onFilter: (f: Filter) => void
  onResult: (r: ResultFilter) => void
  onQuery: (q: string) => void
}

const KINDS = ['all', 'rapid', 'blitz', 'bullet'] as const

export function GamesFilters({ filter, result, query, onFilter, onResult, onQuery }: Props) {
  const { t: T } = useT()
  const t = T.games
  const u = T.ui.games
  const fav = filter === 'fav'
  const todo = filter === 'todo'
  const button = (key: string, label: string, on: boolean, onClick: () => void) => (
    <button key={key} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  )
  return (
    <div className="gm-bar">
      <Seg role="group" aria-label={u.filters}>
        {button('any', u.resAny, result === 'any' && !fav && !todo, () => {
          onResult('any')
          if (fav || todo) onFilter('all')
        })}
        {(['win', 'draw', 'loss'] as const).map((r) =>
          button(r, { win: u.resWin, draw: u.resDraw, loss: u.resLoss }[r], result === r, () => {
            onResult(r)
            if (fav || todo) onFilter('all')
          }),
        )}
        {button('fav', u.favs, fav, () => {
          onResult('any')
          onFilter('fav')
        })}
        {todo && button('todo', u.todo, true, () => onFilter('all'))}
      </Seg>
      <Seg role="group" aria-label={u.kind}>
        {KINDS.map((k) => button(k, k === 'all' ? u.resAny : t.filters[k], filter === k, () => onFilter(k)))}
      </Seg>
      <label className="gm-search">
        <Icon name="search" size={18} />
        <input
          type="search"
          aria-label={u.search}
          value={query}
          placeholder={u.searchHint}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onQuery('')
          }}
        />
      </label>
    </div>
  )
}
