import { useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ChevronDown, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.jpg'
import { categories } from '../data/products'
import { useAuth } from '../context/useAuth'

const dropdownItems = {
  Collections: categories.map((category) => ({ label: category.name, to: `/collections/${category.slug}` })),
}

const desktopLinks = ['Collections']

export default function Navbar({ cartCount }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const reducedMotion = useReducedMotion()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isAdmin = user?.app_metadata?.role === 'admin'
  const shopPage = pathname.startsWith('/collections') || pathname.startsWith('/products')
  const { scrollY } = useScroll()
  const backgroundColor = useTransform(
    scrollY,
    [0, 100],
    shopPage ? ['rgba(255, 250, 247, 0.96)', 'rgba(255, 250, 247, 0.99)'] : ['rgba(74, 30, 48, 0.88)', 'rgba(74, 30, 48, 0.98)'],
  )

  useMotionValueEvent(scrollY, 'change', (latest) => setScrolled(latest > 24))

  const submitSearch = (event) => {
    event.preventDefault()
    const query = searchValue.trim()
    setSearchOpen(false)
    if (query) navigate(`/collections/dresses?search=${encodeURIComponent(query)}`)
  }

  const renderDropdown = (label) => (
    <div key={label} className="relative" onMouseLeave={() => setOpenDropdown('')}>
      <button
        type="button"
        className={`luxury-nav-link flex items-center gap-1 ${shopPage ? 'luxury-nav-link--light' : ''}`}
        aria-expanded={openDropdown === label}
        onClick={() => setOpenDropdown((current) => current === label ? '' : label)}
        onMouseEnter={() => setOpenDropdown(label)}
      >
        {label} <ChevronDown size={11} className={`transition-transform ${openDropdown === label ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {openDropdown === label && (
          <motion.div
            className="absolute left-0 top-full z-[70] mt-1 max-h-[70vh] min-w-[205px] overflow-y-auto border border-ink/10 bg-off-white py-2 shadow-[0_16px_34px_rgba(43,22,32,0.12)]"
            data-lenis-prevent
            initial={{ opacity: 0, y: reducedMotion ? 0 : 7 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : 5 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.2 }}
          >
            {dropdownItems[label].map((item) => (
              <Link
                key={`${label}-${item.label}`}
                to={item.to}
                onClick={() => setOpenDropdown('')}
                className="block px-4 py-2.5 text-[10px] tracking-[0.04em] text-ink/75 transition-colors hover:bg-cream hover:text-wine"
              >
                {item.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )

  return (
    <motion.header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-shadow duration-500 ${
        shopPage
          ? 'border-ink/10 shadow-[0_8px_24px_rgba(43,22,32,0.045)]'
          : scrolled ? 'border-peach/20 shadow-[0_12px_36px_rgba(27,10,19,0.28)]' : 'border-cream/10'
      }`}
      style={{ backgroundColor, backdropFilter: 'blur(18px)' }}
    >
      <div className="mx-auto flex h-[76px] max-w-[1480px] items-center px-4 sm:px-6 md:h-[86px] md:px-10 xl:px-16">
        <Link
          to="/"
          className="shrink-0 rounded-[2px] shadow-[0_4px_18px_rgba(27,10,19,0.12)] transition-transform duration-500 hover:scale-[1.035]"
          aria-label="Nathara home"
        >
          <img src={logo} className="h-[62px] w-[62px] object-cover md:h-[70px] md:w-[70px]" alt="Nathara" />
        </Link>

        <nav className={`ml-auto hidden items-center gap-4 lg:flex xl:gap-6 ${shopPage ? 'text-ink' : 'text-cream'}`} aria-label="Main navigation">
          <Link to="/" className={`luxury-nav-link ${shopPage ? 'luxury-nav-link--light' : ''}`}>Home</Link>
          <Link to="/collections/dresses?sort=newest" className={`luxury-nav-link ${shopPage ? 'luxury-nav-link--light' : ''}`}>New Arrivals</Link>
          <Link to="/#our-story" className={`luxury-nav-link ${shopPage ? 'luxury-nav-link--light' : ''}`}>Our Story</Link>
          {desktopLinks.map(renderDropdown)}
          {isAdmin && <Link to="/admin" className={`luxury-nav-link ${shopPage ? 'luxury-nav-link--light' : ''}`}>Admin</Link>}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-5 md:gap-2">
          <button type="button" onClick={() => setSearchOpen((open) => !open)} className={`grid h-9 w-9 place-items-center rounded-full transition hover:bg-black/5 ${shopPage ? 'text-ink' : 'text-cream'}`} aria-label={searchOpen ? 'Close search' : 'Search'}>
            {searchOpen ? <X size={17} /> : <Search size={17} strokeWidth={1.5} />}
          </button>
          <Link to="/account" className={`hidden h-9 w-9 place-items-center rounded-full transition hover:bg-black/5 sm:grid ${shopPage ? 'text-ink' : 'text-cream'}`} aria-label="Account">
            <UserRound size={17} strokeWidth={1.5} />
          </Link>
          <Link to="/cart" className={`relative grid h-9 w-9 place-items-center rounded-full transition hover:bg-black/5 ${shopPage ? 'text-ink' : 'text-cream'}`} aria-label={`Shopping cart, ${cartCount} items`}>
            <ShoppingBag size={17} strokeWidth={1.45} />
            <span className="absolute -right-0.5 -top-0.5 grid h-[16px] min-w-[16px] place-items-center rounded-full bg-peach px-1 text-[8px] font-medium text-wine-dark">{cartCount}</span>
          </Link>
          <button type="button" onClick={() => setMenuOpen((open) => !open)} className={`grid h-9 w-9 place-items-center rounded-full transition hover:bg-black/5 lg:hidden ${shopPage ? 'text-ink' : 'text-cream'}`} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && (
          <motion.form
            onSubmit={submitSearch}
            className="absolute inset-x-0 top-full border-t border-ink/10 bg-off-white px-5 py-4 shadow-md"
            initial={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -6 }}
          >
            <div className="mx-auto flex max-w-[900px] items-center gap-3">
              <Search size={17} className="text-ink/50" />
              <input autoFocus value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search dresses, styles and fabrics" aria-label="Search products" className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink/40" />
              <button type="submit" className="text-[9px] uppercase tracking-[0.15em] text-wine">Search</button>
            </div>
          </motion.form>
        )}
        {menuOpen && (
          <motion.nav
            className="absolute inset-x-0 top-full max-h-[calc(100vh-76px)] overflow-y-auto border-t border-cream/15 bg-wine-dark px-5 py-4 shadow-xl lg:hidden"
            data-lenis-prevent
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -6 }}
          >
            <Link to="/" onClick={() => setMenuOpen(false)} className="block border-b border-cream/10 py-3 font-display text-xl text-cream">Home</Link>
            <Link to="/collections/dresses?sort=newest" onClick={() => setMenuOpen(false)} className="block border-b border-cream/10 py-3 font-display text-xl text-cream">New Arrivals</Link>
            <Link to="/#our-story" onClick={() => setMenuOpen(false)} className="block border-b border-cream/10 py-3 font-display text-xl text-cream">Our Story</Link>
            {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block border-b border-cream/10 py-3 font-display text-xl text-cream">Admin dashboard</Link>}
            {desktopLinks.map((label) => (
              <div key={label} className="border-b border-cream/10 py-3">
                <button onClick={() => setOpenDropdown((current) => current === label ? '' : label)} aria-expanded={openDropdown === label} className="flex w-full items-center justify-between font-display text-xl text-cream">
                  {label}<ChevronDown size={15} className={openDropdown === label ? 'rotate-180' : ''} />
                </button>
                <AnimatePresence>
                  {openDropdown === label && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      {dropdownItems[label].map((item) => (
                        <Link key={item.label} to={item.to} onClick={() => { setOpenDropdown(''); setMenuOpen(false) }} className="block py-2 pl-3 text-[11px] text-cream/75">{item.label}</Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
            <Link to="/account" onClick={() => setMenuOpen(false)} className="block py-3 font-display text-xl text-cream">My Account</Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
