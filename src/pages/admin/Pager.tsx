interface Props {
  page: number
  pages: number
  size: number
  total: number
  onPage: (page: number) => void
  hint?: string
  noun?: string
}

export function Pager({ page, pages, size, total, onPage, hint, noun = '' }: Props) {
  return (
    <div className="adm-pager">
      <span className="adm-muted adm-small">
        {total ? `${(page - 1) * size + 1}–${Math.min(total, page * size)} of ${total}${noun}` : '0 results'}
        {hint && pages <= 1 ? ` · ${hint}` : ''}
      </span>
      {pages > 1 && (
        <span className="adm-row">
          <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
            ‹
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1)
            .filter((n) => Math.abs(n - page) <= 2 || n === 1 || n === pages)
            .map((n) => (
              <button key={n} type="button" aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)}>
                {n}
              </button>
            ))}
          <button type="button" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Next page">
            ›
          </button>
        </span>
      )}
    </div>
  )
}
