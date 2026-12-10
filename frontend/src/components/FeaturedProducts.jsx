import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Heart, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCatalog } from '../context/useCatalog'
import useParallax from '../hooks/useParallax'

const formatPrice = (price, currency) => currency === 'USD'
  ? `$${Number(price).toLocaleString('en-US')}`
  : `Rs. ${Number(price).toLocaleString('en-LK')}`

function ProductCard({ product, index, onAdd }) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const ref = useRef(null)
  const reducedMotion = useReducedMotion()
  const imageY = useParallax(ref, 30)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [5, -5]), { stiffness: 160, damping: 20 })
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [-5, 5]), { stiffness: 160, damping: 20 })
  const firstInStockVariant = product.sizes?.flatMap((size) => (
    (product.colors ?? []).map((color) => ({ size, color: color.name }))
  )).find(({ size, color }) => Number(product.stockByVariant?.[`${size}::${color}`]) > 0)
  const hasVariantStock = Object.keys(product.stockByVariant ?? {}).length > 0
  const quickAddSize = firstInStockVariant?.size ?? product.sizes?.[0] ?? ''
  const quickAddColor = firstInStockVariant?.color ?? product.colors?.[0]?.name ?? ''
  const canQuickAdd = product.availability !== 'Out of Stock' && (!hasVariantStock || Boolean(firstInStockVariant))

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => {
      setIsMobile(media.matches)
      pointerX.set(0)
      pointerY.set(0)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [pointerX, pointerY])

  const handlePointerMove = (event) => {
    if (reducedMotion || isMobile || event.pointerType === 'touch' || !ref.current) return
    const bounds = ref.current.getBoundingClientRect()
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5)
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5)
  }

  const resetTilt = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <motion.article
      ref={ref}
      className="product-card group"
      initial={{ opacity: 0, x: reducedMotion ? 0 : index % 2 === 0 ? -18 : 18, y: 14 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reducedMotion ? 0.15 : 0.65, delay: reducedMotion ? 0 : (index % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div className="relative overflow-hidden bg-peach-light">
        <div className="aspect-[0.82] overflow-hidden">
          <motion.div className="h-[118%] w-full" style={{ y: imageY }}>
            <img src={product.image} alt={product.alt} className="product-image h-full w-full object-cover" loading="lazy" />
          </motion.div>
        </div>
        <span className="absolute left-3 top-3 bg-off-white/90 px-2.5 py-1 text-[8px] uppercase tracking-[0.14em] text-wine md:left-4 md:top-4 md:text-[9px]">
          {product.badge ?? 'Made for moments'}
        </span>
        <button
          type="button"
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-off-white/90 transition-colors md:right-4 md:top-4 ${
            isFavorite ? 'text-wine' : 'text-ink/70 hover:text-wine'
          }`}
          onClick={() => setIsFavorite((favorite) => !favorite)}
          aria-label={isFavorite ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={isFavorite}
        >
          <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          className="quick-add absolute inset-x-0 bottom-0 flex min-h-12 items-center justify-center gap-2 bg-wine/95 text-[9px] font-medium uppercase tracking-[0.2em] text-white hover:bg-wine-dark md:min-h-14"
          onClick={() => onAdd(product, 1, { size: quickAddSize, color: quickAddColor })}
          aria-label={`Quick add ${product.name} in size ${quickAddSize}, ${quickAddColor}`}
          disabled={!canQuickAdd}
        >
          <Plus size={14} /> {canQuickAdd ? 'Quick add' : 'Sold out'}
        </button>
      </div>
      <div className="flex items-start justify-between gap-2 pt-3">
        <div>
          <span className="text-[8px] uppercase tracking-[0.17em] text-wine/70">{product.category ?? product.occasion}</span>
          <Link to={`/products/${product.slug}`} className="mt-1 block font-display text-[20px] leading-tight text-ink md:text-[23px]">{product.name}</Link>
        </div>
        <span className="pt-4 text-[12px] text-wine">{formatPrice(product.price, product.currency)}</span>
      </div>
    </motion.article>
  )
}

export default function FeaturedProducts({ onAdd }) {
  const reducedMotion = useReducedMotion()
  const { products } = useCatalog()
  return (
    <section id="shop" className="bg-cream px-5 py-20 md:px-10 md:py-28 xl:px-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-9 flex items-end justify-between gap-4 md:mb-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: reducedMotion ? 0.15 : 0.55 }}
          >
            <span className="section-kicker">A little something special</span>
            <h2 className="editorial-heading mt-3 text-[clamp(2.9rem,5vw,4.6rem)] leading-[0.9] text-wine">
              The <em>little edit</em>
            </h2>
          </motion.div>
          <a href="#collections" className="mb-1 hidden items-center gap-2 text-[9px] font-medium uppercase tracking-[0.17em] text-wine md:flex">
            View all dresses <ArrowRight size={14} />
          </a>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-5 md:gap-y-10">
          {products.slice(0, 4).map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} onAdd={onAdd} />
          ))}
        </div>
        <div className="mt-9 text-center md:hidden">
          <a href="#collections" className="button-outline">Explore all dresses <ArrowRight size={14} /></a>
        </div>
      </div>
    </section>
  )
}
