import { Dropdown } from '../../components/Dropdown.tsx'
import { useT } from '../../i18n/index.tsx'
import type { Filter, ResultFilter } from './types.ts'

interface Props {
  filter: Filter
  result: ResultFilter
  query: string
  onFilter: (f: Filter) => void
  onResult: (r: ResultFilter) => void
  onQuery: (q: string) => void
}

const KINDS: Filter[] = ['all', 'blitz', 'rapid', 'bullet', 'fav']

export function GamesFilters({ filter, result, query, onFilter, onResult, onQuery }: Props) {
  const { t: T } = useT()
  const t = T.games
  const u = T.ui.games
  const todo = filter === 'todo'
  const chip = (key: string, label: string, on: boolean, onClick: () => void) => (
    <button key={key} type="button" className="gm-fchip" aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  )
  return (
    <div className="gm-bar">
      <div className="gm-pills" role="group" aria-label={u.filters}>
        {chip('any', u.resAny, result === 'any' && filter === 'all', () => {
          onResult('any')
          onFilter('all')
        })}
        {(['win', 'draw', 'loss'] as const).map((r) =>
          chip(r, { win: u.resWin, draw: u.resDraw, loss: u.resLoss }[r], result === r, () =>
            onResult(result === r ? 'any' : r),
          ),
        )}
        {chip('todo', u.todo, todo, () => onFilter(todo ? 'all' : 'todo'))}
        <Dropdown
          className="gm-pick"
          buttonClassName="ed-input"
          label={u.kind}
          value={todo ? 'all' : filter}
          options={KINDS.map((f) => ({
            value: f,
            label: f === 'all' ? u.anyKind : f === 'fav' ? u.favs : t.filters[f as 'blitz' | 'rapid' | 'bullet'],
          }))}
          onChange={onFilter}
        />
      </div>
      <input
        className="ed-input gm-search"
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
    </div>
  )
}
