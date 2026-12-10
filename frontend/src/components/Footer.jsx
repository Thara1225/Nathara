import { MoveUpRight } from 'lucide-react'
import logo from '../assets/logo.jpg'

const currentYear = new Date().getFullYear()

const footerLinks = [
  ['Shop all frocks', '#shop'],
  ['Our story', '#our-story'],
  ['Size guide', '#'],
  ['Contact us', 'mailto:hello@nathara.com'],
]

export default function Footer() {
  return (
    <footer className="bg-wine px-5 pb-7 pt-12 text-cream md:px-10 md:pb-8 md:pt-16 xl:px-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="grid gap-10 border-b border-cream/20 pb-10 md:grid-cols-[1.2fr_0.8fr_1fr] md:gap-14 md:pb-14">
          <div>
            <a href="#" className="inline-flex items-center gap-3" aria-label="Nathara home">
              <img src={logo} className="h-[110px] w-[110px]" alt="" />
            </a>
            <p className="mt-4 max-w-[300px] font-display text-[22px] italic leading-tight text-cream/80">
              A unique of beauty, not just fashion.
            </p>
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-[0.2em] text-cream/60">Explore</span>
            <ul className="mt-4 space-y-3">
              {footerLinks.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="text-[12px] font-light text-cream/85 transition hover:text-white">{label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:justify-self-end">
            <span className="text-[9px] uppercase tracking-[0.2em] text-cream/60">A little hello</span>
            <a href="mailto:hello@nathara.com" className="mt-4 flex items-center gap-2 text-[13px] text-cream/90">
              hello@nathara.com <MoveUpRight size={13} />
            </a>
            <a href="https://www.facebook.com/nathara.store" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-[12px] text-cream/80 transition hover:text-white" aria-label="Visit Nathara on Facebook">
              <MoveUpRight size={15} /> Visit us on Facebook
            </a>
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-5 text-[9px] font-light tracking-[0.07em] text-cream/55 md:flex-row md:items-center md:justify-between">
          <span>© {currentYear} Nathara. Made with a little extra love.</span>
          <span>Privacy · Terms · Shipping & returns</span>
        </div>
      </div>
    </footer>
  )
}
