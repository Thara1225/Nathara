import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, X } from 'lucide-react'
import { Link } from 'react-router-dom'

const formatPrice = (price) => `Rs. ${price.toLocaleString('en-LK')}`

export default function QuickViewModal({ product, onClose, onAddToCart }) {
  const [selection, setSelection] = useState({ productId: '', size: '', color: '' })
  const firstInStockVariant = product?.sizes?.flatMap((size) => (
    (product.colors ?? []).map((color) => ({ size, color: color.name }))
  )).find(({ size, color }) => Number(product.stockByVariant?.[`${size}::${color}`]) > 0)
  const selectedSize = selection.productId === product?.id ? selection.size : firstInStockVariant?.size ?? product?.sizes[0] ?? ''
  const selectedColor = selection.productId === product?.id ? selection.color : firstInStockVariant?.color ?? product?.colors[0]?.name ?? ''

  useEffect(() => {
    if (!product) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [product, onClose])

  if (!product) return null
  const variantStock = product.stockByVariant?.[`${selectedSize}::${selectedColor}`]
  const hasVariantStock = Object.keys(product.stockByVariant ?? {}).length > 0
  const isAvailable = hasVariantStock ? Number(variantStock) > 0 : product.availability === 'In Stock'

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/55 p-4" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="quick-view-title" className="relative grid w-full max-w-[780px] overflow-hidden bg-off-white md:grid-cols-2">
        <button onClick={onClose} aria-label="Close quick view" className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-off-white/95 text-ink">
          <X size={17} />
        </button>
        <div className="max-h-[45vh] overflow-hidden bg-[#f0eeeb] md:max-h-[620px]">
          <img src={product.image} alt={product.alt} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col justify-center p-6 md:p-10">
          <span className="text-[9px] uppercase tracking-[0.2em] text-wine">{product.type}</span>
          <h2 id="quick-view-title" className="editorial-heading mt-2 text-4xl leading-none text-ink">{product.name}</h2>
          <p className="mt-3 text-sm text-ink">{formatPrice(product.price)}</p>
          <p className="mt-5 text-[12px] leading-6 text-ink/65">
            An effortless Nathara piece, thoughtfully chosen for comfort, flattering lines and everyday elegance.
          </p>
          <div className="mt-5">
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.12em]">
              <span>Choose size</span>
              <span className="text-ink/50">{selectedSize}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {product.sizes.map((size) => (
                <button key={size} type="button" onClick={() => setSelection({ productId: product.id, size, color: selectedColor })} aria-pressed={selectedSize === size} className={`grid h-8 min-w-8 place-items-center border px-2 text-[9px] ${selectedSize === size ? 'border-wine bg-wine text-white' : 'border-ink/20 text-ink'}`}>
                  {size}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[9px] uppercase tracking-[0.12em]">Choose colour · {selectedColor}</p>
            <div className="mt-2 flex gap-2">
              {product.colors.map((color) => (
                <button key={color.name} type="button" onClick={() => setSelection({ productId: product.id, size: selectedSize, color: color.name })} aria-label={`Select ${color.name}`} aria-pressed={selectedColor === color.name} className={`h-6 w-6 rounded-full border p-0.5 ${selectedColor === color.name ? 'border-ink' : 'border-transparent'}`}>
                  <span className="block h-full w-full rounded-full border border-ink/15" style={{ backgroundColor: color.hex }} />
                </button>
              ))}
            </div>
          </div>
          <button onClick={() => onAddToCart(product, 1, { size: selectedSize, color: selectedColor })} disabled={!isAvailable || !selectedSize} className="mt-7 flex min-h-11 items-center justify-center bg-wine px-5 text-[9px] uppercase tracking-[0.16em] text-white transition-colors hover:bg-wine-dark disabled:cursor-not-allowed disabled:bg-ink/35">
            {isAvailable ? 'Add to bag' : 'Currently unavailable'}
          </button>
          <Link to={`/products/${product.slug}`} onClick={onClose} className="mt-4 inline-flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.15em] text-ink/70 hover:text-wine">
            View full details <ArrowRight size={13} />
          </Link>
        </div>
      </section>
    </div>,
    document.body,
  )
}
