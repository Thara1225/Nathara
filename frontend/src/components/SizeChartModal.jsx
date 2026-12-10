import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const sizes = [
  ['XXS', '31', '24.5', '35', '4', '0', '32', '4'],
  ['XS', '32.5', '26', '36.5', '6', '2', '34', '6'],
  ['S', '34', '27.5', '38', '8', '4', '36', '8'],
  ['M', '36', '29.5', '40', '10', '6', '38', '10'],
  ['L', '38', '31.5', '42', '12', '8', '40', '12'],
  ['XL', '40', '33.5', '44', '14', '10', '42', '14'],
  ['XXL', '42', '35.5', '46', '16', '12', '44', '16'],
  ['XXXL', '44', '37.5', '48', '18', '14', '46', '18'],
]

const measurements = [
  { name: 'Bust', text: 'Measure around the fullest part of your bust.' },
  { name: 'Waist', text: 'Measure around the narrowest part of your waist.' },
  { name: 'Hip', text: 'Measure around the fullest part of your hips.' },
]

export default function SizeChartModal({ onClose }) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[120] grid place-items-center bg-ink/60 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-chart-title"
        data-lenis-prevent
        className="relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto bg-off-white px-4 pb-6 pt-5 shadow-2xl sm:px-8 sm:pb-8 sm:pt-7"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close size chart"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center border border-ink/15 text-ink/70 transition hover:border-wine hover:text-wine sm:right-6 sm:top-6"
        >
          <X size={18} />
        </button>

        <header className="border-b border-ink/10 pb-5 pr-12 text-center sm:pb-7">
          <p className="text-[9px] uppercase tracking-[0.24em] text-wine">Nathara · Fit guide</p>
          <h2 id="size-chart-title" className="editorial-heading mt-2 text-4xl tracking-[0.12em] text-ink sm:text-5xl">
            Size chart
          </h2>
        </header>

        <section aria-labelledby="product-measurements-title" className="pt-5 sm:pt-7">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-wine">Find your best fit</p>
              <h3 id="product-measurements-title" className="mt-1 font-medium text-ink">Product measurements</h3>
            </div>
            <span className="text-[10px] text-ink/55">Bust, waist &amp; hip in inches</span>
          </div>

          <div className="overflow-x-auto border border-ink/20" tabIndex="0" aria-label="Scrollable size measurements table">
            <table className="w-full min-w-[690px] border-collapse text-center text-[11px] sm:text-xs">
              <thead className="bg-cream-warm/70">
                <tr>
                  {['Size', 'Bust', 'Waist', 'Hip', 'UK', 'US', 'EU', 'AU'].map((heading) => (
                    <th key={heading} scope="col" className="border-b border-r border-ink/20 px-3 py-3 font-medium last:border-r-0">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sizes.map((row) => (
                  <tr key={row[0]} className="odd:bg-white even:bg-cream/55">
                    {row.map((value, index) => (
                      index === 0
                        ? <th key={index} scope="row" className="border-t border-r border-ink/15 px-3 py-3 font-medium">{value}</th>
                        : <td key={index} className="border-t border-r border-ink/15 px-3 py-3 last:border-r-0">{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[10px] leading-5 text-ink/55">
            * Measurements are taken by hand and may vary by 1–2 cm. For the best fit, compare your body measurements with the chart.
          </p>
        </section>

        <section aria-labelledby="measure-yourself-title" className="mt-7 border-t border-ink/10 pt-6 sm:mt-8 sm:pt-7">
          <div className="mb-4">
            <p className="text-[9px] uppercase tracking-[0.18em] text-wine">A simple measuring guide</p>
            <h3 id="measure-yourself-title" className="editorial-heading mt-1 text-2xl text-ink">How to measure</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {measurements.map((measurement, index) => (
              <div key={measurement.name} className="flex items-start gap-3 bg-cream/65 p-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-[11px] text-white">{index + 1}</span>
                <div>
                  <h4 className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink">{measurement.name}</h4>
                  <p className="mt-1 text-[11px] leading-5 text-ink/65">{measurement.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </section>
    </div>,
    document.body,
  )
}
