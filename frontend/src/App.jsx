import { Suspense, lazy, useEffect, useState } from 'react'
import { MotionConfig, motion, useReducedMotion, useScroll } from 'framer-motion'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Lenis from 'lenis'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import CategoryGrid from './components/CategoryGrid'
import FeaturedProducts from './components/FeaturedProducts'
import BrandBand from './components/BrandBand'
import Testimonials from './components/Testimonials'
import Footer from './components/Footer'
import { useAuth } from './context/useAuth'
import { useCart } from './context/useCart'
import { supabaseConfigured } from './lib/supabase'

const CollectionPage = lazy(() => import('./pages/CollectionPage'))
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))

function SmoothScroll() {
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (shouldReduceMotion) return undefined

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: true })
    let frameId
    const raf = (time) => {
      lenis.raf(time)
      frameId = requestAnimationFrame(raf)
    }

    frameId = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(frameId)
      lenis.destroy()
    }
  }, [shouldReduceMotion])

  return null
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX: scrollYProgress }}
      aria-hidden="true"
    />
  )
}

function RouteScrollReset() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

function App() {
  const { user } = useAuth()
  const { items, addItem } = useCart()
  const [cartNotice, setCartNotice] = useState('')
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const cartCount = items.reduce((count, item) => count + item.quantity, 0)

  const addToCart = async (product, quantity = 1, options = {}) => {
    if (!supabaseConfigured) {
      navigate('/account')
      return
    }
    if (!user) {
      navigate(`/account?return=${encodeURIComponent(pathname)}`)
      return
    }

    try {
      await addItem(product, quantity, options)
      setCartNotice('')
      navigate('/cart')
    } catch (error) {
      setCartNotice(error instanceof Error ? error.message : 'We could not add this item to your saved cart.')
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <RouteScrollReset />
      <ScrollProgress />
      <Navbar cartCount={cartCount} />
      {cartNotice && (
        <div role="alert" className="fixed right-4 top-24 z-[110] flex max-w-sm items-center gap-4 border border-red-800/20 bg-white p-4 text-sm text-red-900 shadow-lg">
          <span>{cartNotice}</span>
          <button type="button" onClick={() => setCartNotice('')} aria-label="Dismiss message" className="text-red-900 underline">Close</button>
        </div>
      )}
      <Suspense fallback={<main className="min-h-screen bg-off-white pt-32 text-center text-xs text-ink/60">Loading collection…</main>}>
        <Routes>
          <Route path="/" element={
            <>
              <main>
                <Hero />
                <CategoryGrid />
                <FeaturedProducts onAdd={addToCart} />
                <BrandBand />
                <Testimonials />
              </main>
              <Footer />
            </>
          } />
          <Route path="/collections/:slug" element={<><CollectionPage onAddToCart={addToCart} /><Footer /></>} />
          <Route path="/products/:slug" element={<><ProductDetailsPage key={pathname} onAddToCart={addToCart} /><Footer /></>} />
          <Route path="/account" element={<><AccountPage /><Footer /></>} />
          <Route path="/cart" element={<><CartPage /><Footer /></>} />
          <Route path="/admin" element={<><AdminPage /><Footer /></>} />
          <Route path="*" element={<><CollectionPage onAddToCart={addToCart} /><Footer /></>} />
        </Routes>
      </Suspense>
    </MotionConfig>
  )
}

export default App
