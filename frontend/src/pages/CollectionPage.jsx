import { useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import CollectionHeader from '../components/collection/CollectionHeader'
import FilterSidebar from '../components/collection/FilterSidebar'
import ProductToolbar from '../components/collection/ProductToolbar'
import ProductGrid from '../components/collection/ProductGrid'
import QuickViewModal from '../components/collection/QuickViewModal'
import { collectionPriceLimit } from '../data/ProductData'
import { categories } from '../data/products'
import { useCatalog } from '../context/useCatalog'

const initialFilters = () => ({
  size: [],
  availability: [],
  color: [],
  type: [],
  fabric: [],
  occasion: [],
  minPrice: '0',
  maxPrice: String(collectionPriceLimit),
})

const matchesSelected = (selected, value) => (
  selected.some((option) => option.toLocaleLowerCase() === value?.toLocaleLowerCase())
)

export default function CollectionPage({ onAddToCart }) {
  const { products } = useCatalog()
  const { slug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const category = categories.find((item) => item.slug === slug)
  const collectionTitle = slug === 'dresses' ? null : category
  const [filters, setFilters] = useState(initialFilters)
  const [gridColumns, setGridColumns] = useState(4)
  const [filterOpen, setFilterOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const sortBy = searchParams.get('sort') ?? 'featured'
  const search = (searchParams.get('search') ?? '').trim().toLowerCase()

  const filteredProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      if (category && product.collection !== category.slug) return false
      if (filters.size.length && !product.sizes.some((size) => matchesSelected(filters.size, size))) return false
      if (filters.availability.length && !filters.availability.includes(product.availability)) return false
      if (filters.color.length && !product.colors.some((color) => matchesSelected(filters.color, color.name))) return false
      if (filters.type.length && !matchesSelected(filters.type, product.type)) return false
      if (filters.fabric.length && !matchesSelected(filters.fabric, product.fabric)) return false
      if (filters.occasion.length && !matchesSelected(filters.occasion, product.occasion)) return false
      if (product.price < Number(filters.minPrice) || product.price > Number(filters.maxPrice)) return false
      if (search && !`${product.name} ${product.type} ${product.fabric} ${product.occasion}`.toLowerCase().includes(search)) return false
      return true
    })

    switch (sortBy) {
      case 'newest':
        return filtered.sort((a, b) => b.created - a.created)
      case 'price-asc':
        return filtered.sort((a, b) => a.price - b.price)
      case 'price-desc':
        return filtered.sort((a, b) => b.price - a.price)
      case 'best-selling':
        return filtered.sort((a, b) => b.sold - a.sold)
      default:
        return filtered.sort((a, b) => a.featured - b.featured)
    }
  }, [category, filters, products, search, sortBy])

  const activeFilters = Object.entries(filters).some(([key, value]) => (
    key === 'minPrice' ? Number(value) > 0
      : key === 'maxPrice' ? Number(value) < collectionPriceLimit
        : value.length > 0
  )) || Boolean(search)

  const clearFilters = () => {
    setFilters(initialFilters())
    if (searchParams.has('search')) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('search')
      setSearchParams(nextParams, { replace: true })
    }
  }

  const changeSort = (value) => {
    const nextParams = new URLSearchParams(searchParams)
    if (value === 'featured') nextParams.delete('sort')
    else nextParams.set('sort', value)
    setSearchParams(nextParams, { replace: true })
  }

  return (
    <main className="collection-page min-h-screen bg-off-white px-4 pb-20 pt-[100px] text-ink sm:px-6 md:px-10 md:pt-[112px] xl:px-16">
      <div className="mx-auto max-w-[1480px]">
        <CollectionHeader category={collectionTitle} productCount={filteredProducts.length} />
        {search && (
          <div className="mt-4 flex items-center justify-between bg-cream-warm/60 px-3 py-2 text-[11px]">
            <span>Search results for <strong>&ldquo;{searchParams.get('search')}&rdquo;</strong></span>
            <button onClick={clearFilters} className="text-wine underline underline-offset-2">Clear search</button>
          </div>
        )}
        <div className="mt-3 grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)] xl:gap-9">
          <FilterSidebar
            filters={filters}
            setFilters={setFilters}
            onClear={clearFilters}
            open={filterOpen}
            onClose={() => setFilterOpen(false)}
            products={products}
          />
          <section aria-label="Collection products" className="min-w-0">
            <ProductToolbar
              count={filteredProducts.length}
              gridColumns={gridColumns}
              setGridColumns={setGridColumns}
              sortBy={sortBy}
              setSortBy={changeSort}
              onOpenFilters={() => setFilterOpen(true)}
            />
            {activeFilters && (
              <div className="flex items-center justify-between py-2 text-[10px] text-ink/60">
                <span>Filters applied</span>
                <button onClick={clearFilters} className="text-wine underline underline-offset-2">Clear all filters</button>
              </div>
            )}
            <ProductGrid
              products={filteredProducts}
              columns={gridColumns}
              onQuickView={setQuickViewProduct}
            />
          </section>
        </div>
      </div>
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(product, quantity, options) => {
          void onAddToCart(product, quantity, options)
          setQuickViewProduct(null)
        }}
      />
    </main>
  )
}
