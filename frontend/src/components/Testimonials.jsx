import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Star } from 'lucide-react'
import useParallax from '../hooks/useParallax'

const stories = [
  {
    quote: 'She twirled all evening and told every person she met that it was her “princess dress.” We will treasure these photos forever.',
    name: 'Amelia R.',
    note: 'Mum to Sophie, age 5',
  },
  {
    quote: 'The fabric, the little details, the way it arrived wrapped — it felt like opening something made just for our girl.',
    name: 'Priya S.',
    note: 'Mum to Anika, age 7',
  },
  {
    quote: 'A birthday dress she can run, dance, and just be herself in. Beautifully made and even more beautiful in person.',
    name: 'Clara M.',
    note: 'Mum to Evie, age 4',
  },
]

function TestimonialCard({ story, index, reducedMotion }) {
  const ref = useRef(null)
  const cardY = useParallax(ref, 24)

  return (
    <motion.article
      ref={ref}
      className="flex min-h-[260px] flex-col bg-cream px-6 py-7 md:min-h-[300px] md:px-8 md:py-9"
      initial={{ opacity: 0, scale: 0.95, x: index === 0 ? -16 : index === 2 ? 16 : 0 }}
      whileInView={{ opacity: 1, scale: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: reducedMotion ? 0.15 : 0.65, delay: reducedMotion ? 0 : index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      style={{ y: cardY }}
    >
      <div className="flex gap-1 text-peach" aria-label="5 out of 5 stars">
        {Array.from({ length: 5 }, (_, star) => <Star key={star} size={12} fill="currentColor" strokeWidth={0} />)}
      </div>
      <p className="mt-5 flex-1 font-display text-[21px] leading-[1.3] text-wine md:text-[24px]">“{story.quote}”</p>
      <div className="mt-6 border-t border-wine/10 pt-4">
        <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-ink">{story.name}</span>
        <span className="mt-1 block text-[10px] font-light text-ink/60">{story.note}</span>
      </div>
    </motion.article>
  )
}

export default function Testimonials() {
  const reducedMotion = useReducedMotion()
  return (
    <section className="bg-off-white px-5 py-20 md:px-10 md:py-28 xl:px-20">
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          className="mx-auto mb-10 max-w-[620px] text-center md:mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reducedMotion ? 0.15 : 0.6 }}
        >
          <span className="section-kicker">The sweetest little notes</span>
          <h2 className="editorial-heading mt-3 text-[clamp(2.9rem,5vw,4.6rem)] leading-[0.9] text-wine">
            Loved <em>out loud</em>
          </h2>
        </motion.div>
        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {stories.map((story, index) => (
            <TestimonialCard
              key={story.name}
              story={story}
              index={index}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
