import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'

const heroImage =
  'https://images.pexels.com/photos/1620760/pexels-photo-1620760.jpeg?auto=compress&cs=tinysrgb&w=1800'

export default function Hero() {
  const ref = useRef(null)
  const reducedMotion = useReducedMotion()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const motionOff = reducedMotion || isMobile
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const backgroundY = useTransform(scrollYProgress, [0, 1], [0, motionOff ? 0 : 140])
  const orbY = useTransform(scrollYProgress, [0, 1], [0, motionOff ? 0 : 210])
  const foregroundY = useTransform(scrollYProgress, [0, 1], [0, motionOff ? 0 : -78])
  const headingScale = useTransform(scrollYProgress, [0, 0.75], [1, motionOff ? 1 : 0.9])
  const headingOpacity = useTransform(scrollYProgress, [0, 0.8], [1, motionOff ? 1 : 0.08])

  return (
    <section ref={ref} className="hero relative isolate min-h-[100svh] overflow-hidden bg-wine-dark pt-[76px] md:min-h-[850px] md:pt-[86px]">
      <motion.div className="absolute inset-0 z-0" style={{ y: backgroundY }} aria-hidden="true">
        <img
          src={heroImage}
          alt=""
          className="h-full w-full object-cover object-[62%_0%]"
          fetchPriority="high"
        />
      </motion.div>
      <div
        className="absolute inset-0 z-10 bg-[linear-gradient(90deg,rgba(43,22,32,0.86)_0%,rgba(43,22,32,0.67)_43%,rgba(43,22,32,0.18)_100%),linear-gradient(0deg,rgba(43,22,32,0.30),rgba(43,22,32,0.12))] max-md:bg-[linear-gradient(90deg,rgba(43,22,32,0.68),rgba(43,22,32,0.38)),linear-gradient(0deg,rgba(43,22,32,0.46),rgba(43,22,32,0.22))]"
        aria-hidden="true"
      />
      <motion.div className="absolute inset-0 z-20" style={{ y: orbY }} aria-hidden="true">
        <div className="hero-orb absolute left-[4%] top-[25%] h-28 w-28 rounded-full bg-peach/15 blur-2xl md:left-[12%] md:h-48 md:w-48" />
        <div className="hero-orb hero-orb--delay absolute right-[39%] top-[14%] h-24 w-24 rounded-full bg-white/10 blur-2xl md:right-[34%] md:h-40 md:w-40" />
        <div className="hero-orb absolute bottom-[12%] right-[4%] h-32 w-32 rounded-full bg-peach/20 blur-3xl md:right-[12%] md:h-56 md:w-56" />
      </motion.div>

      <div className="relative z-30 mx-auto grid min-h-[calc(100svh-76px)] max-w-[1440px] items-center px-5 pb-24 pt-16 md:min-h-[764px] md:px-10 md:pb-24 xl:px-20">
        <motion.div className="max-w-[660px]" style={{ y: foregroundY }}>
          <motion.div style={{ scale: headingScale, opacity: headingOpacity }} className="origin-left">
            <span className="section-kicker mb-5">A little magic, made to twirl</span>
            <h1 className="hero-heading editorial-heading max-w-[650px] text-[clamp(3.9rem,8vw,7.3rem)] leading-[0.83] text-off-white">
              For her
              <br />
              <em>most lovely</em>
              <br />
              moments.
            </h1>
            <p className="mt-7 max-w-[390px] text-[14px] font-light leading-7 text-off-white/85 md:mt-8 md:text-[15px]">
              Thoughtful little frocks for the big, beautiful memories she&apos;ll carry forever.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5 md:mt-9">
              <a href="#shop" className="inline-flex min-h-12 items-center justify-center gap-3 bg-cream px-5 text-[10px] font-medium uppercase tracking-[0.17em] text-wine transition hover:bg-white md:px-6">
                Discover the collection <ArrowUpRight size={14} />
              </a>
              <a href="#our-story" className="text-[10px] font-medium uppercase tracking-[0.17em] text-off-white underline decoration-off-white/50 underline-offset-4">
                Our little story
              </a>
            </div>
          </motion.div>
        </motion.div>

        <a href="#collections" className="absolute bottom-8 left-5 hidden items-center gap-3 text-[9px] uppercase tracking-[0.2em] text-off-white/80 md:flex md:left-10 xl:left-20">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-off-white/50"><ArrowDown size={13} /></span>
          Scroll to explore
        </a>
        <span className="absolute bottom-9 right-5 hidden font-display text-[17px] italic text-off-white/80 md:block md:right-10 xl:right-20">A unique of beauty, not just fashion.</span>
      </div>
    </section>
  )
}
