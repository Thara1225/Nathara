import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

export default function BrandBand() {
  const ref = useRef(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const background = useTransform(
    scrollYProgress,
    [0, 0.48, 1],
    ['#f0d9cc', '#f3ddd0', '#f8ece3'],
  )
  const quoteY = useTransform(scrollYProgress, [0, 1], [reducedMotion ? 0 : 52, reducedMotion ? 0 : -52])
  const quoteScale = useTransform(scrollYProgress, [0.05, 0.48, 0.9], [0.95, 1.02, 0.97])

  return (
    <motion.section
      ref={ref}
      id="our-story"
      className="relative min-h-[112vh] overflow-hidden"
      style={{ backgroundColor: background }}
    >
      <div className="sticky top-0 flex min-h-[100svh] items-center justify-center overflow-hidden px-5 py-20 md:px-10">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="float-orb float-orb--one absolute left-[7%] top-[15%] h-36 w-36 md:h-64 md:w-64" />
          <div className="float-orb float-orb--two absolute right-[17%] top-[12%] h-16 w-16 md:h-28 md:w-28" />
          <div className="float-orb float-orb--three absolute bottom-[8%] right-[8%] h-48 w-48 md:h-[360px] md:w-[360px]" />
          <div className="float-orb float-orb--four absolute bottom-[17%] left-[22%] h-12 w-12 md:h-20 md:w-20" />
        </div>
        <motion.div
          className="relative z-10 mx-auto max-w-[900px] text-center"
          style={{ y: quoteY, scale: quoteScale }}
          initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-kicker">A note from our heart</span>
          <blockquote className="editorial-heading mt-7 text-[clamp(2.5rem,6.6vw,6.5rem)] leading-[0.94] text-wine">
            “A unique of beauty,
            <br />
            <em>not just fashion.</em>”
          </blockquote>
          <p className="mx-auto mt-7 max-w-[430px] text-[13px] font-light leading-7 text-ink/70">
            We make the dresses she&apos;ll remember wearing, long after the last song and the final slice of cake.
          </p>
          <span className="mt-7 block font-display text-[20px] italic text-wine/80">With love, Nathara</span>
        </motion.div>
        <span className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[8px] uppercase tracking-[0.22em] text-wine/45">Made to be remembered</span>
      </div>
    </motion.section>
  )
}
