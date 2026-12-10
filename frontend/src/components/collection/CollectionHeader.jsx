import { Link } from 'react-router-dom'

export default function CollectionHeader({ category, productCount }) {
  const description = category?.description ?? 'A considered edit of dresses, made for memorable days and beautiful evenings.'
  const title = category?.name ?? 'Dresses'

  return (
    <header className="border-b border-ink/10 pb-7 pt-7 md:pb-9 md:pt-9">
      <nav aria-label="Breadcrumb" className="mb-5 text-[10px] tracking-[0.08em] text-ink/55">
        <Link to="/" className="transition-colors hover:text-wine">Home</Link>
        <span className="px-2">/</span>
        <span aria-current="page" className="text-ink">{title}</span>
      </nav>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <span className="text-[9px] uppercase tracking-[0.22em] text-wine">The Nathara collection</span>
          <h1 className="editorial-heading mt-2 text-[clamp(2.8rem,5vw,4.7rem)] leading-[0.92] text-ink">{title}</h1>
          <p className="mt-3 max-w-[540px] text-[13px] font-light leading-6 text-ink/65">{description}</p>
        </div>
        <span className="text-[11px] text-ink/65">{productCount} {productCount === 1 ? 'piece' : 'pieces'}</span>
      </div>
    </header>
  )
}
