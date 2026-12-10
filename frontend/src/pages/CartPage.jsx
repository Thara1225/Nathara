import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { supabaseConfigured } from '../lib/supabase'

const WHATSAPP_NUMBER = '94711291392'

const formatPrice = (amount, currency) => (
  currency === 'LKR'
    ? `Rs. ${Number(amount).toLocaleString('en-LK')}`
    : new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(Number(amount))
)

const formatTotals = (items) => {
  const totals = items.reduce((result, item) => {
    result[item.currency] = (result[item.currency] ?? 0) + Number(item.unit_price) * item.quantity
    return result
  }, {})
  return Object.entries(totals).map(([currency, amount]) => formatPrice(amount, currency))
}

export default function CartPage() {
  const { user, loading: authLoading } = useAuth()
  const { items, loading: cartLoading, error: cartError, updateQuantity, removeItem } = useCart()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [actionError, setActionError] = useState('')

  if (!supabaseConfigured) {
    return (
      <main className="min-h-screen bg-off-white px-5 pb-20 pt-[120px] text-ink md:px-10 md:pt-36">
        <section className="mx-auto max-w-2xl border border-ink/10 bg-white p-6 sm:p-10">
          <p className="text-[9px] uppercase tracking-[0.2em] text-wine">Shopping bag</p>
          <h1 className="editorial-heading mt-3 text-4xl">Connect your account</h1>
          <p className="mt-4 text-sm leading-6 text-ink/65">Set up Supabase email accounts and the saved-cart table to use your shopping bag.</p>
          <Link to="/account" className="button-primary mt-6">Account setup</Link>
        </section>
      </main>
    )
  }

  if (authLoading || cartLoading) {
    return <main className="min-h-screen bg-off-white px-5 pt-40 text-center text-sm text-ink/60">Loading your saved bag…</main>
  }

  if (!user) return <Navigate to="/account?return=%2Fcart" replace />

  const totalLines = formatTotals(items)
  const handleCheckout = (event) => {
    event.preventDefault()
    setActionError('')
    const lines = items.map((item) => {
      const variant = [item.size && `Size: ${item.size}`, item.color && `Colour: ${item.color}`].filter(Boolean).join(', ')
      return `• ${item.product_name}${variant ? ` (${variant})` : ' (size not specified)'} × ${item.quantity} — ${formatPrice(item.unit_price * item.quantity, item.currency)}`
    })
    const message = [
      'Hello Nathara, I would like to place an order.',
      '',
      `Name: ${name.trim()}`,
      `Email: ${user.email}`,
      `Phone: ${phone.trim()}`,
      `Delivery address: ${address.trim()}`,
      '',
      'Order items:',
      ...lines,
      '',
      `Order total: ${totalLines.join(' + ')}`,
      '',
      'Please confirm availability, delivery, and the final total. I understand the order is not confirmed until Nathara replies.',
    ].join('\n')
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="min-h-screen bg-off-white px-4 pb-20 pt-[112px] text-ink sm:px-6 md:px-10 md:pt-32">
      <div className="mx-auto max-w-[1180px]">
        <p className="text-[9px] uppercase tracking-[0.2em] text-wine">Your Nathara account</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-5">
          <h1 className="editorial-heading text-4xl sm:text-5xl">Shopping bag</h1>
          <p className="text-xs text-ink/55">{user.email}</p>
        </div>

        {cartError && <p role="alert" className="mt-5 border border-red-800/20 bg-red-50 p-3 text-sm text-red-900">{cartError}</p>}
        {actionError && <p role="alert" className="mt-5 border border-red-800/20 bg-red-50 p-3 text-sm text-red-900">{actionError}</p>}

        {items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="editorial-heading text-3xl">Your bag is waiting</p>
            <p className="mt-2 text-sm text-ink/60">Explore the collection and add a dress to your saved bag.</p>
            <Link to="/collections/dresses" className="button-primary mt-6">Explore dresses</Link>
          </div>
        ) : (
          <div className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
            <section aria-label="Items in your shopping bag" className="divide-y divide-ink/10">
              {items.map((item) => (
                <article key={item.id} className="grid grid-cols-[78px_minmax(0,1fr)] gap-4 py-4 first:pt-0 sm:grid-cols-[100px_minmax(0,1fr)_auto] sm:gap-5">
                  <img src={item.image_url} alt={item.product_name} className="aspect-[0.75] w-full object-cover" />
                  <div className="min-w-0">
                    <h2 className="text-sm text-ink">{item.product_name}</h2>
                    <p className="mt-1 text-[11px] text-ink/55">
                      {[item.size && `Size ${item.size}`, item.color].filter(Boolean).join(' · ') || 'Size not specified'}
                    </p>
                    <p className="mt-2 text-xs font-medium">{formatPrice(item.unit_price, item.currency)}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex h-8 items-center border border-ink/20">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.product_name} quantity`}
                          disabled={item.quantity <= 1}
                          onClick={async () => {
                            setActionError('')
                            try {
                              await updateQuantity(item.id, item.quantity - 1)
                            } catch (error) {
                              setActionError(error instanceof Error ? error.message : 'Could not update this item.')
                            }
                          }}
                          className="grid h-full w-8 place-items-center text-ink/65 disabled:opacity-30"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="min-w-6 text-center text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.product_name} quantity`}
                          disabled={item.quantity >= 10}
                          onClick={async () => {
                            setActionError('')
                            try {
                              await updateQuantity(item.id, item.quantity + 1)
                            } catch (error) {
                              setActionError(error instanceof Error ? error.message : 'Could not update this item.')
                            }
                          }}
                          className="grid h-full w-8 place-items-center text-ink/65 disabled:opacity-30"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          setActionError('')
                          try {
                            await removeItem(item.id)
                          } catch (error) {
                            setActionError(error instanceof Error ? error.message : 'Could not remove this item.')
                          }
                        }}
                        aria-label={`Remove ${item.product_name} from bag`}
                        className="grid h-8 w-8 place-items-center text-ink/45 transition hover:text-wine"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <span className="col-start-2 text-right text-xs font-medium sm:col-start-3">
                    {formatPrice(Number(item.unit_price) * item.quantity, item.currency)}
                  </span>
                </article>
              ))}
            </section>

            <aside className="h-fit border border-ink/10 bg-white p-5 sm:p-6">
              <h2 className="editorial-heading text-2xl">Delivery &amp; checkout</h2>
              <p className="mt-2 text-[11px] leading-5 text-ink/60">
                Add your delivery details. We’ll open WhatsApp with your order addressed to +94 71 129 1392.
              </p>
              <form onSubmit={handleCheckout} className="mt-5 space-y-3">
                <label className="block text-[9px] uppercase tracking-[0.12em] text-ink/65">
                  Full name
                  <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 min-h-10 w-full border border-ink/20 bg-off-white px-3 text-xs normal-case tracking-normal outline-none focus:border-wine" />
                </label>
                <label className="block text-[9px] uppercase tracking-[0.12em] text-ink/65">
                  Phone number
                  <input required type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1.5 min-h-10 w-full border border-ink/20 bg-off-white px-3 text-xs normal-case tracking-normal outline-none focus:border-wine" />
                </label>
                <label className="block text-[9px] uppercase tracking-[0.12em] text-ink/65">
                  Delivery address
                  <textarea required autoComplete="street-address" rows="3" value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1.5 w-full resize-y border border-ink/20 bg-off-white px-3 py-2 text-xs normal-case tracking-normal outline-none focus:border-wine" />
                </label>
                <div className="border-t border-ink/10 pt-4">
                  <div className="flex items-start justify-between gap-3 text-xs">
                    <span>Order total</span>
                    <span className="text-right font-medium">{totalLines.join(' + ')}</span>
                  </div>
                </div>
                <button type="submit" className="flex min-h-12 w-full items-center justify-center bg-[#25D366] px-4 text-[10px] font-medium uppercase tracking-[0.13em] text-white transition hover:bg-[#1fb95a]">
                  Send order on WhatsApp
                </button>
                <p className="text-[10px] leading-5 text-ink/50">
                  This sends an order request, not a payment. Nathara will confirm availability, delivery, and the final total in WhatsApp.
                </p>
              </form>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}