import { useState } from 'react'
import { ArrowLeft, Camera, Heart, Minus, Plus, Ruler, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import SizeChartModal from '../components/SizeChartModal'
import VirtualTryOnModal from '../components/VirtualTryOnModal'
import { useCatalog } from '../context/useCatalog'

const formatPrice = (price) => `Rs. ${Number(price).toLocaleString('en-LK')}`

export default function ProductDetailsPage({ onAddToCart }) {
  const { slug } = useParams()
  const { products, loading } = useCatalog()
  const product = products.find((item) => item.slug === slug)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColorChoice, setSelectedColorChoice] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [wishlisted, setWishlisted] = useState(false)
  const [tryOnOpen, setTryOnOpen] = useState(false)
  const [sizeChartOpen, setSizeChartOpen] = useState(false)
  const selectedColor = selectedColorChoice || product?.colors[0]?.name || ''

  if (!product) {
    if (loading) {
      return <main className="min-h-screen bg-off-white px-5 pt-36 text-center text-sm text-ink/60">Loading dress…</main>
    }
    return (
      <main className="grid min-h-screen place-items-center bg-off-white px-6 pt-24 text-center">
        <div>
          <h1 className="font-display text-4xl text-ink">We couldn&apos;t find that dress</h1>
          <Link to="/collections/dresses" className="mt-5 inline-block text-[11px] text-wine underline underline-offset-4">Browse all dresses</Link>
        </div>
      </main>
    )
  }

  const variantStock = product.stockByVariant?.[`${selectedSize}::${selectedColor}`]
  const hasVariantStock = Object.keys(product.stockByVariant ?? {}).length > 0
  const isAvailable = hasVariantStock ? Number(variantStock) > 0 : product.availability === 'In Stock'
  const maxQuantity = hasVariantStock ? Math.min(10, Math.max(0, Number(variantStock) || 0)) : 10
  const productImages = product.images?.length ? product.images : [product.image]

  return (
    <main className="min-h-screen bg-off-white px-5 pb-20 pt-[112px] md:px-10 md:pt-32">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
          <Link to={`/collections/${product.collection}`} className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-ink/65 transition hover:text-wine">
            <ArrowLeft size={14} /> Back to collection
          </Link>
          <nav aria-label="Breadcrumb" className="text-[9px] uppercase tracking-[0.12em] text-ink/45">
            <Link to="/" className="hover:text-wine">Home</Link>
            <span className="px-2">/</span>
            <Link to={`/collections/${product.collection}`} className="hover:text-wine">Dresses</Link>
            <span className="px-2">/</span>
            <span className="text-ink/70">{product.name}</span>
          </nav>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] lg:gap-16">
          <section aria-label={`${product.name} images`} className="grid gap-3 sm:grid-cols-[76px_minmax(0,1fr)]">
            <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col sm:overflow-visible">
              {productImages.map((image, index) => (
                <button key={`${image}-${index}`} type="button" onClick={() => setSelectedImage(index)} aria-label={`Show product photo ${index + 1}`} aria-current={selectedImage === index} className={`w-[64px] shrink-0 overflow-hidden border p-0.5 sm:w-full ${selectedImage === index ? 'border-wine' : 'border-transparent'}`}>
                  <img src={image} alt="" className="aspect-[0.72] h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="group relative order-1 overflow-hidden bg-cream-warm sm:order-2">
              <img src={productImages[selectedImage] ?? product.image} alt={product.alt} className="aspect-[0.78] h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.025]" />
              <span className="absolute bottom-4 left-4 bg-off-white/90 px-3 py-2 text-[9px] uppercase tracking-[0.16em] text-ink/75">Nathara · {product.type}</span>
              <span className="absolute right-4 top-4 bg-off-white/90 px-3 py-2 text-[9px] uppercase tracking-[0.12em] text-ink/65">01 / 01</span>
            </div>
          </section>

          <section className="flex flex-col py-2 lg:py-8">
            <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-wine">
              <span className="h-px w-6 bg-wine" />
              {product.type} · {product.fabric}
            </div>
            <h1 className="editorial-heading mt-4 text-[clamp(2.8rem,5vw,4.4rem)] leading-[0.92] text-ink">{product.name}</h1>
            <div className="mt-5 flex items-baseline gap-2">
              <p className="text-[22px] font-medium tracking-wide text-ink">{formatPrice(product.price)}</p>
              <span className="text-[10px] uppercase tracking-[0.14em] text-ink/50">LKR</span>
            </div>
            <p className="mt-5 max-w-[470px] text-[13px] font-light leading-7 text-ink/65">
              {product.description || 'Thoughtfully selected for an effortless fit and all-day comfort. A timeless Nathara piece for your wardrobe.'}
            </p>

            <div className="mt-8 border-t border-ink/10 pt-6">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em]">
                <span>Colour: <span className="text-ink/60">{selectedColor}</span></span>
              </div>
              <div className="mt-3 flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => {
                      setSelectedColorChoice(color.name)
                      setQuantity(1)
                    }}
                    aria-label={`Select ${color.name}`}
                    aria-pressed={selectedColor === color.name}
                    className={`grid h-8 w-8 place-items-center rounded-full border transition ${selectedColor === color.name ? 'border-ink p-1' : 'border-transparent'}`}
                  >
                    <span className="h-full w-full rounded-full border border-ink/10" style={{ backgroundColor: color.hex }} />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em]">
                <span>Select size</span>
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(true)}
                  aria-haspopup="dialog"
                  className="inline-flex items-center gap-1.5 text-ink/55 underline underline-offset-4 transition hover:text-wine"
                >
                  <Ruler size={12} /> Size chart
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size)
                      setQuantity(1)
                    }}
                    aria-pressed={selectedSize === size}
                    className={`grid h-11 min-w-11 place-items-center border px-3 text-[10px] transition ${selectedSize === size ? 'border-wine bg-wine text-white' : 'border-ink/20 text-ink hover:border-wine'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.14em]">Quantity</span>
              <div className="flex h-10 items-center border border-ink/20">
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity" className="grid h-full w-10 place-items-center text-ink/70 hover:text-wine">
                  <Minus size={14} />
                </button>
                <span aria-live="polite" className="min-w-8 text-center text-xs">{quantity}</span>
                <button type="button" disabled={!isAvailable || quantity >= maxQuantity} onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))} aria-label="Increase quantity" className="grid h-full w-10 place-items-center text-ink/70 hover:text-wine disabled:cursor-not-allowed disabled:opacity-40">
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => onAddToCart(product, quantity, { size: selectedSize, color: selectedColor })}
                disabled={!selectedSize || !isAvailable || quantity > maxQuantity}
                className="min-h-12 flex-1 bg-wine px-5 text-[10px] uppercase tracking-[0.16em] text-white transition-colors hover:bg-wine-dark disabled:cursor-not-allowed disabled:bg-ink/30"
              >
                {!selectedSize ? 'Choose a size' : !isAvailable ? 'Sold out in this option' : 'Add to bag'}
              </button>
              <button onClick={() => setWishlisted((value) => !value)} aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wishlisted} className="grid h-12 w-12 place-items-center border border-ink/20 text-ink transition hover:border-wine hover:text-wine">
                <Heart size={17} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button type="button" onClick={() => setTryOnOpen(true)} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 border border-wine/35 bg-cream px-5 text-[10px] uppercase tracking-[0.14em] text-wine transition hover:border-wine hover:bg-peach-light">
              <Camera size={16} strokeWidth={1.6} /> Virtual try-on
            </button>

            <div className="mt-6 flex items-start gap-3 border-t border-ink/10 pt-5 text-[10px] leading-5 text-ink/60">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-wine" />
              <div>
                <p className="text-ink">A little more peace of mind</p>
                <p>Complimentary local delivery on orders over Rs. 20,000. Your photo stays on this device when using the try-on preview.</p>
              </div>
            </div>
          </section>
        </div>

        <section className="mt-16 border-t border-ink/10 py-8">
          <p className="text-[9px] uppercase tracking-[0.2em] text-wine">Made for your moments</p>
          <h2 className="editorial-heading mt-3 text-3xl text-ink">Details to love</h2>
          <div className="mt-5 grid gap-4 text-[12px] font-light leading-6 text-ink/65 sm:grid-cols-3">
            <p>Designed for comfort with a flattering {product.type.toLowerCase()} silhouette.</p>
            <p>Crafted in {product.fabric.toLowerCase()}, made for {product.occasion.toLowerCase()} moments.</p>
            <p>Available in {product.colors.map((color) => color.name).join(' and ')}. Please refer to the size guide before ordering.</p>
          </div>
        </section>
      </div>
      {sizeChartOpen && <SizeChartModal onClose={() => setSizeChartOpen(false)} />}
      {tryOnOpen && <VirtualTryOnModal product={product} onClose={() => setTryOnOpen(false)} />}
    </main>
  )
}
