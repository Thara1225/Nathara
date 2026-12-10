import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { filterOptions, collectionPriceLimit } from '../../data/ProductData'

const groups = [
  ['sizes', 'Size', 'size'],
  ['availability', 'Availability', 'availability'],
  ['dressTypes', 'Dress type', 'type'],
  ['fabrics', 'Fabric', 'fabric'],
  ['occasions', 'Occasion', 'occasion'],
]

const uniqueOptions = (values) => {
  const options = new Map()
  values.filter(Boolean).forEach((value) => {
    const key = value.toLocaleLowerCase()
    if (!options.has(key)) options.set(key, value)
  })
  return [...options.values()]
}

function ChoiceGroup({ title, options, value, onToggle, counts }) {
  return (
    <fieldset className="border-t border-ink/10 py-4">
      <legend className="mb-3 text-[11px] font-medium tracking-[0.04em] text-ink">{title}</legend>
      <div className="space-y-2.5">
        {options.map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-2.5 text-[11px] text-ink/75">
            <input
              type="checkbox"
              checked={value.some((selected) => selected.toLocaleLowerCase() === option.toLocaleLowerCase())}
              onChange={() => onToggle(option)}
              className="h-3.5 w-3.5 accent-[#6c2b42]"
            />
            <span className="flex-1">{option}</span>
            {counts && <span className="text-[10px] text-ink/40">{counts[option] ?? 0}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function FilterSidebar({ filters, setFilters, onClear, open, onClose, products }) {
  const [isDesktop, setIsDesktop] = useState(false)
  const options = {
    ...filterOptions,
    sizes: uniqueOptions([...filterOptions.sizes, ...products.flatMap((product) => product.sizes ?? [])]),
    dressTypes: uniqueOptions([...filterOptions.dressTypes, ...products.map((product) => product.type)]),
    fabrics: uniqueOptions([...filterOptions.fabrics, ...products.map((product) => product.fabric)]),
    occasions: uniqueOptions([...filterOptions.occasions, ...products.map((product) => product.occasion)]),
    colors: [...new Map([
      ...filterOptions.colors,
      ...products.flatMap((product) => product.colors ?? []),
    ].map((color) => [color.name.toLocaleLowerCase(), color])).values()],
  }

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1280px)')
    const update = () => setIsDesktop(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!open || isDesktop) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isDesktop, open])

  const toggle = (key, value) => {
    setFilters((current) => ({
      ...current,
      [key]: current[key].some((item) => item.toLocaleLowerCase() === value.toLocaleLowerCase())
        ? current[key].filter((item) => item.toLocaleLowerCase() !== value.toLocaleLowerCase())
        : [...current[key], value],
    }))
  }

  const setPrice = (key, value) => {
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) return
    const clamped = Math.max(0, Math.min(collectionPriceLimit, parsed))
    setFilters((current) => {
      if (key === 'minPrice') {
        return { ...current, minPrice: Math.min(clamped, Number(current.maxPrice)) }
      }
      return { ...current, maxPrice: Math.max(clamped, Number(current.minPrice)) }
    })
  }

  return (
    <>
      {open && <button className="fixed inset-0 top-[76px] z-[60] bg-ink/35 md:top-[86px] xl:hidden" onClick={onClose} aria-label="Close filters" />}
      <aside
        className={`collection-filter fixed bottom-0 left-0 top-[76px] z-[70] w-[min(86vw,340px)] overflow-y-auto bg-off-white px-5 pb-8 pt-5 transition-transform duration-300 md:top-[86px] xl:sticky xl:inset-auto xl:top-28 xl:z-auto xl:block xl:h-[calc(100vh-9rem)] xl:w-auto xl:translate-x-0 xl:bg-transparent xl:px-0 xl:pt-0 ${
          open ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'
        }`}
        data-lenis-prevent
        style={{ WebkitOverflowScrolling: 'touch' }}
        aria-label="Product filters"
        aria-hidden={!open && !isDesktop}
        inert={!open && !isDesktop}
      >
        <div className="mb-4 flex items-center justify-between xl:hidden">
          <h2 className="font-display text-2xl text-ink">Filters</h2>
          <button onClick={onClose} aria-label="Close filters" className="grid h-9 w-9 place-items-center text-ink"><X size={18} /></button>
        </div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="hidden text-[10px] font-medium uppercase tracking-[0.17em] text-ink xl:block">Refine your edit</h2>
          <button onClick={onClear} className="text-[10px] text-wine underline underline-offset-4">Clear all</button>
        </div>

        <ChoiceGroup
          title="Size"
          options={options.sizes}
          value={filters.size}
          onToggle={(value) => toggle('size', value)}
        />
        <ChoiceGroup
          title="Availability"
          options={options.availability}
          value={filters.availability}
          onToggle={(value) => toggle('availability', value)}
        />

        <fieldset className="border-t border-ink/10 py-4">
          <legend className="mb-3 text-[11px] font-medium text-ink">Price <span className="font-normal text-ink/50">(LKR)</span></legend>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center border border-ink/15 px-2">
              <span className="text-[9px] text-ink/50">Rs.</span>
              <input aria-label="Minimum price in LKR" type="number" min="0" max={collectionPriceLimit} value={filters.minPrice} onChange={(event) => setPrice('minPrice', event.target.value)} className="min-w-0 w-full bg-transparent px-1.5 py-2 text-[10px] outline-none" />
            </label>
            <label className="flex items-center border border-ink/15 px-2">
              <span className="text-[9px] text-ink/50">Rs.</span>
              <input aria-label="Maximum price in LKR" type="number" min="0" max={collectionPriceLimit} value={filters.maxPrice} onChange={(event) => setPrice('maxPrice', event.target.value)} className="min-w-0 w-full bg-transparent px-1.5 py-2 text-[10px] outline-none" />
            </label>
          </div>
          <div className="relative mt-4 h-5">
            <div className="absolute left-0 right-0 top-2 h-px bg-ink/20" />
            <div
              className="absolute top-2 h-px bg-wine"
              style={{
                left: `${(Number(filters.minPrice) / collectionPriceLimit) * 100}%`,
                right: `${100 - (Number(filters.maxPrice) / collectionPriceLimit) * 100}%`,
              }}
            />
            <input
              aria-label="Minimum price slider"
              className="price-slider absolute inset-0 z-10"
              type="range"
              min="0"
              max={collectionPriceLimit}
              step="500"
              value={filters.minPrice}
              onChange={(event) => setPrice('minPrice', event.target.value)}
            />
            <input
              aria-label="Maximum price slider"
              className="price-slider absolute inset-0 z-20"
              type="range"
              min="0"
              max={collectionPriceLimit}
              step="500"
              value={filters.maxPrice}
              onChange={(event) => setPrice('maxPrice', event.target.value)}
            />
          </div>
        </fieldset>

        <fieldset className="border-t border-ink/10 py-4">
          <legend className="mb-3 text-[11px] font-medium text-ink">Color</legend>
          <div className="flex flex-wrap gap-2.5">
            {options.colors.map((color) => (
              <button
                key={color.name}
                type="button"
                title={color.name}
                aria-label={`Filter by ${color.name}`}
                aria-pressed={filters.color.includes(color.name)}
                onClick={() => toggle('color', color.name)}
                className={`grid h-7 w-7 place-items-center rounded-full border transition ${
                  filters.color.includes(color.name) ? 'border-wine ring-1 ring-wine ring-offset-2' : 'border-ink/15 hover:border-ink/50'
                }`}
              >
                <span className="h-5 w-5 rounded-full border border-ink/10" style={{ backgroundColor: color.hex }} />
              </button>
            ))}
          </div>
        </fieldset>

        {groups.slice(2).map(([optionKey, title, filterKey]) => (
          <ChoiceGroup
            key={filterKey}
            title={title}
            options={options[optionKey]}
            value={filters[filterKey]}
            onToggle={(value) => toggle(filterKey, value)}
          />
        ))}
      </aside>
    </>
  )
}
