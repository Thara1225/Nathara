import { useEffect, useState } from 'react'
import { useReducedMotion, useScroll, useTransform } from 'framer-motion'

export default function useParallax(ref, distance = 36) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const reducedMotion = useReducedMotion()
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  return useTransform(
    scrollYProgress,
    [0, 1],
    [reducedMotion || isMobile ? 0 : distance, reducedMotion || isMobile ? 0 : -distance],
  )
}
