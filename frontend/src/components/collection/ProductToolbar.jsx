import { SlidersHorizontal } from 'lucide-react'

const columns = [2, 3, 4, 5]
const sortOptions = [
  ['featured', 'Featured'],
  ['newest', 'Newest'],
  ['price-asc', 'Price: Low to High'],
  ['price-desc', 'Price: High to Low'],
  ['best-selling', 'Best Selling'],
]

export default function ProductToolbar({ count, gridColumns, setGridColumns, sortBy, setSortBy, onOpenFilters }) {
  return (
    <div className="flex min-h-[56px] flex-wrap items-center justify-between gap-3 border-b border-ink/10 py-3">
      <button onClick={onOpenFilters} className="inline-flex h-9 items-center gap-2 border border-ink/20 px-3 text-[10px] text-ink xl:hidden">
        <SlidersHorizontal size={13} strokeWidth={1.6} /> Filters
      </button>
      <span className="hidden text-[11px] text-ink/65 sm:block">{count} products</span>
      <div className="ml-auto flex items-center gap-4">
        <div className="hidden items-center gap-1 border-r border-ink/10 pr-4 md:flex" aria-label="Product grid columns">
          {columns.map((column) => (
            <button
              key={column}
              type="button"
              onClick={() => setGridColumns(column)}
              aria-label={`${column} columns`}
              aria-pressed={gridColumns === column}
              className={`grid h-8 w-8 place-items-center text-[10px] transition ${
                gridColumns === column ? 'text-wine' : 'text-ink/40 hover:text-ink'
              }`}
            >
              <span className="flex h-3.5 items-stretch gap-[2px]">
                {Array.from({ length: column }, (_, index) => <i key={index} className="block w-[2px] bg-current" />)}
              </span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[10px] text-ink/55">
          <span className="hidden sm:inline">Sort by</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="h-9 min-w-[145px] border border-ink/20 bg-transparent px-2.5 text-[10px] text-ink outline-none focus:border-wine">
            {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
    </div>
  )
}
