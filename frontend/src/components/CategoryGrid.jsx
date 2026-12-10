import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../data/products'
import useParallax from '../hooks/useParallax'

function CategoryCard({ category, index }) {
  const ref = useRef(null)
  const reducedMotion = useReducedMotion()
  const imageY = useParallax(ref, 50)

  return (
    <motion.div
      ref={ref}
      className="group relative block overflow-hidden bg-peach-light"
      initial={{ opacity: 0, y: reducedMotion ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: reducedMotion ? 0.15 : 0.65, delay: reducedMotion ? 0 : index * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link to={`/collections/${category.slug}`} className="block">
        <div className="relative h-[330px] overflow-hidden md:h-[430px]">
          <motion.img
            src={category.image}
            alt=""
            className="category-photo absolute inset-0 h-[118%] w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
            style={{ y: imageY, objectPosition: category.position }}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-ink/5" />
          <div className="absolute inset-x-5 bottom-5 flex items-end justify-between text-white md:inset-x-7 md:bottom-7">
            <div>
              <span className="mb-1 block text-[9px] uppercase tracking-[0.2em] text-white/75">0{index + 1} — Nathara collection</span>
              <h3 className="font-display text-[32px] leading-none md:text-[39px]">{category.name}</h3>
              <p className="mt-2 max-w-[250px] text-[11px] font-light leading-5 text-white/85 md:text-[12px]">{category.description}</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-full border border-white/60 transition group-hover:bg-white group-hover:text-wine">
              <ArrowUpRight size={17} strokeWidth={1.4} />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default function CategoryGrid() {
  const reducedMotion = useReducedMotion()
  return (
    <section id="collections" className="bg-off-white px-5 py-20 md:px-10 md:py-28 xl:px-20">
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          className="mb-9 flex flex-col justify-between gap-5 md:mb-12 md:flex-row md:items-end"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reducedMotion ? 0.15 : 0.55 }}
        >
          <div>
            <span className="section-kicker">Little looks, lovely moments</span>
            <h2 className="editorial-heading mt-3 text-[clamp(2.9rem,5vw,4.6rem)] leading-[0.9] text-wine">
              Find her <em>kind of magic</em>
            </h2>
          </div>
          <p className="max-w-[285px] text-[13px] font-light leading-6 text-ink/70">
            From cake candles to first dances, there&apos;s a little Nathara for every story.
          </p>
        </motion.div>
        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {categories.map((category, index) => (
            <CategoryCard key={category.name} category={category} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
