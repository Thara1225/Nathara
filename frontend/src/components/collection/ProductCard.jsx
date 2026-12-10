import { useState } from 'react'
import { Heart, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

const formatPrice = (price) => `Rs. ${price.toLocaleString('en-LK')}`

export default function ProductCard({ product, onQuickView }) {
  const [isWishlisted, setIsWishlisted] = useState(false)

  return (
    <article className="collection-product group min-w-0">
      <div className="relative overflow-hidden bg-[#f0eeeb]">
        <Link to={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <div className="aspect-[0.76] overflow-hidden">
            <img
              src={product.image}
              alt={product.alt}
              loading="lazy"
              className="collection-product-image h-full w-full object-cover"
            />
          </div>
        </Link>
        <span className={`absolute left-2 top-2 px-2 py-1 text-[8px] uppercase tracking-[0.12em] ${
          product.availability === 'In Stock' ? 'bg-off-white/90 text-ink/75' : 'bg-ink/80 text-white'
        }`}>
          {product.availability}
        </span>
        <button
          type="button"
          onClick={() => setIsWishlisted((value) => !value)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-off-white/95 text-ink transition hover:text-wine"
        >
          <Heart size={15} strokeWidth={1.5} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
        <div className="collection-card-actions absolute inset-x-0 bottom-0 flex translate-y-full flex-col gap-px transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0 sm:flex-row sm:gap-1">
          <button type="button" onClick={() => onQuickView(product)} className="flex h-9 w-full flex-1 items-center justify-center gap-1.5 whitespace-nowrap bg-off-white/95 px-2 text-[9px] uppercase leading-none tracking-[0.08em] text-ink hover:bg-white sm:h-10 sm:px-1">
            <Search size={12} className="shrink-0" /> Quick view
          </button>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            disabled={product.availability !== 'In Stock'}
            className="h-9 w-full flex-1 whitespace-nowrap bg-wine px-2 text-[9px] uppercase leading-none tracking-[0.08em] text-white transition-colors hover:bg-wine-dark disabled:cursor-not-allowed disabled:bg-ink/50 sm:h-10 sm:px-1"
          >
            {product.availability === 'In Stock' ? 'Choose options' : 'Unavailable'}
          </button>
        </div>
      </div>
      <div className="flex items-start justify-between gap-2 pt-2.5">
        <div className="min-w-0">
          <Link to={`/products/${product.slug}`} className="block truncate text-[11px] text-ink transition-colors hover:text-wine">{product.name}</Link>
          <div className="mt-2 flex items-center gap-1.5" aria-label={`Available colors: ${product.colors.map((color) => color.name).join(', ')}`}>
            {product.colors.map((color) => (
              <span key={color.name} title={color.name} className="h-3 w-3 rounded-full border border-ink/15" style={{ backgroundColor: color.hex }} />
            ))}
            <span className="ml-1 text-[9px] text-ink/45">{product.sizes.length} sizes</span>
          </div>
        </div>
        <span className="shrink-0 text-[10px] font-medium text-ink">{formatPrice(product.price)}</span>
      </div>
    </article>
  )
}
