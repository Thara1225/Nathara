import ProductCard from './ProductCard'

export default function ProductGrid({ products, columns, onQuickView }) {
  if (!products.length) {
    return (
      <div className="grid min-h-[320px] place-items-center px-6 text-center">
        <div>
          <h2 className="font-display text-3xl text-ink">No dresses found</h2>
          <p className="mt-2 text-[12px] text-ink/55">Try clearing a filter or choosing a different size.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="collection-product-grid grid gap-x-3 gap-y-8 py-5 md:gap-x-5 md:gap-y-10" style={{ '--product-columns': columns }}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onQuickView={onQuickView} />
      ))}
    </div>
  )
}
