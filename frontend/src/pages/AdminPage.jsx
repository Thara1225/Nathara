import { useCallback, useEffect, useMemo, useState } from 'react'
import { ImagePlus, PackagePlus, Pencil, Save, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../data/products'
import { filterOptions } from '../data/ProductData'
import { useAuth } from '../context/useAuth'
import { useCatalog } from '../context/useCatalog'

const emptyForm = {
  slug: '',
  name: '',
  price: '',
  collection: categories[0]?.slug ?? 'casual-frocks',
  type: filterOptions.dressTypes[0],
  fabric: filterOptions.fabrics[0],
  occasion: 'Party',
  badge: 'New arrival',
  featured: '99',
  alt: '',
  description: '',
  sizes: 'S, M, L',
  colors: 'Blush, #d9a9a0',
  images: [],
  active: true,
}

const formatPrice = (price) => `Rs. ${Number(price).toLocaleString('en-LK')}`
const stockKey = (size, color) => `${size}::${color}`

function parseSizes(value) {
  return [...new Set(value.split(',').map((size) => size.trim()).filter(Boolean))]
}

function parseColors(value) {
  return value.split('\n').map((line) => {
    const [name, hex] = line.split(',').map((part) => part.trim())
    return { name, hex }
  }).filter((color) => color.name || color.hex)
}

function objectPathFromPublicUrl(url) {
  const marker = '/product-images/'
  const index = url.indexOf(marker)
  return index < 0 ? '' : decodeURIComponent(url.slice(index + marker.length))
}

function Field({ label, value, onChange, type = 'text', required = false, ...props }) {
  return (
    <label className="block text-[10px] uppercase tracking-[0.12em] text-ink/70">
      {label}
      <input
        value={value}
        onChange={onChange}
        type={type}
        required={required}
        className="mt-2 min-h-11 w-full border border-ink/15 bg-white px-3 text-sm normal-case tracking-normal text-ink outline-none focus:border-wine"
        {...props}
      />
    </label>
  )
}

function SelectField({ label, value, onChange, options }) {
  const availableOptions = value && !options.includes(value) ? [value, ...options] : options

  return (
    <label className="block text-[10px] uppercase tracking-[0.12em] text-ink/70">
      {label}
      <select
        value={value}
        onChange={onChange}
        className="mt-2 min-h-11 w-full border border-ink/15 bg-white px-3 text-sm normal-case tracking-normal text-ink outline-none focus:border-wine"
      >
        {availableOptions.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  )
}

export default function AdminPage() {
  const { user, loading: authLoading, supabaseClient } = useAuth()
  const { refreshCatalog } = useCatalog()
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingSlug, setEditingSlug] = useState('')
  const [stockByVariant, setStockByVariant] = useState({})
  const [selectedFiles, setSelectedFiles] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const isAdmin = user?.app_metadata?.role === 'admin'
  const sizes = useMemo(() => parseSizes(form.sizes), [form.sizes])
  const colors = useMemo(() => parseColors(form.colors), [form.colors])
  const variants = useMemo(
    () => sizes.flatMap((size) => colors.map((color) => ({ size, color: color.name }))),
    [sizes, colors],
  )

  const loadProducts = useCallback(async () => {
    if (!isAdmin || !supabaseClient) {
      setLoadingProducts(false)
      return
    }

    setLoadingProducts(true)
    const { data, error: loadError } = await supabaseClient
      .from('products')
      .select('*, product_variants(size, color, stock)')
      .order('updated_at', { ascending: false })

    if (loadError) setError(`Products could not be loaded: ${loadError.message}`)
    else {
      setProducts(data ?? [])
      setError('')
    }
    setLoadingProducts(false)
  }, [isAdmin, supabaseClient])

  useEffect(() => {
    if (!isAdmin || !supabaseClient) return undefined

    let active = true
    const fetchProducts = async () => {
      const { data, error: loadError } = await supabaseClient
        .from('products')
        .select('*, product_variants(size, color, stock)')
        .order('updated_at', { ascending: false })
      if (!active) return
      if (loadError) setError(`Products could not be loaded: ${loadError.message}`)
      else {
        setProducts(data ?? [])
        setError('')
      }
      setLoadingProducts(false)
    }

    void fetchProducts()
    return () => {
      active = false
    }
  }, [isAdmin, supabaseClient])

  const startNewProduct = () => {
    setEditingSlug('')
    setForm(emptyForm)
    setStockByVariant({})
    setSelectedFiles([])
    setError('')
    setNotice('')
  }

  const editProduct = (product) => {
    setEditingSlug(product.slug)
    setForm({
      slug: product.slug,
      name: product.name,
      price: String(product.price),
      collection: product.collection,
      type: product.type,
      fabric: product.fabric,
      occasion: product.occasion,
      badge: product.badge,
      featured: String(product.featured),
      alt: product.alt,
      description: product.description,
      sizes: (product.sizes ?? []).join(', '),
      colors: (product.colors ?? []).map(({ name, hex }) => `${name}, ${hex}`).join('\n'),
      images: product.image_urls ?? [],
      active: product.active,
    })
    setStockByVariant(Object.fromEntries(
      (product.product_variants ?? []).map(({ size, color, stock }) => [stockKey(size, color), String(stock)]),
    ))
    setSelectedFiles([])
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNameChange = (event) => {
    const name = event.target.value
    setForm((current) => ({
      ...current,
      name,
      ...(!editingSlug && !current.slug ? {
        slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      } : {}),
    }))
  }

  const saveProduct = async (event) => {
    event.preventDefault()
    if (!supabaseClient) {
      setError('Supabase is not connected.')
      return
    }

    const slug = form.slug.trim().toLowerCase()
    const validColors = colors.every(({ name, hex }) => name && /^#[0-9a-f]{6}$/i.test(hex))
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      setError('Use a product URL made of lowercase letters, numbers, and hyphens.')
      return
    }
    if (!sizes.length || !colors.length || !validColors) {
      setError('Add at least one size and one colour using “Name, #hexcode” on each colour line.')
      return
    }
    if (!form.images.length && !selectedFiles.length) {
      setError('Upload at least one product photo.')
      return
    }
    if (selectedFiles.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024)) {
      setError('Photos must be JPG, PNG, or WebP files no larger than 8 MB each.')
      return
    }

    setSaving(true)
    setError('')
    setNotice('')
    const uploadedPaths = []
    let cleanupWarning = ''
    try {
      const uploadedUrls = []
      for (const [index, file] of selectedFiles.entries()) {
        const extensionByType = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
        const path = `${slug}/${crypto.randomUUID()}-${index}.${extensionByType[file.type]}`
        const { error: uploadError } = await supabaseClient.storage
          .from('product-images')
          .upload(path, file, { contentType: file.type, cacheControl: '3600', upsert: false })
        if (uploadError) throw new Error(`Photo upload failed: ${uploadError.message}`)
        uploadedPaths.push(path)
        const { data } = supabaseClient.storage.from('product-images').getPublicUrl(path)
        uploadedUrls.push(data.publicUrl)
      }

      const imageUrls = [...form.images, ...uploadedUrls]
      const productRecord = {
        slug,
        name: form.name.trim(),
        price: Number(form.price),
        currency: 'LKR',
        image_urls: imageUrls,
        alt: form.alt.trim() || `${form.name.trim()} Nathara dress`,
        sizes,
        colors,
        type: form.type.trim(),
        fabric: form.fabric.trim(),
        occasion: form.occasion.trim(),
        collection: form.collection,
        description: form.description.trim(),
        badge: form.badge.trim(),
        featured: Math.max(1, Number(form.featured) || 99),
        active: form.active,
        updated_at: new Date().toISOString(),
      }
      const { error: saveError } = await supabaseClient.from('products').upsert(productRecord, { onConflict: 'slug' })
      if (saveError) throw new Error(`Product could not be saved: ${saveError.message}`)

      const { error: clearVariantsError } = await supabaseClient
        .from('product_variants')
        .delete()
        .eq('product_slug', slug)
      if (clearVariantsError) throw new Error(`Product details were saved, but old stock could not be replaced: ${clearVariantsError.message}`)

      const variantRows = variants.map(({ size, color }) => ({
        product_slug: slug,
        size,
        color,
        stock: Math.max(0, Math.floor(Number(stockByVariant[stockKey(size, color)]) || 0)),
      }))
      const { error: variantError } = await supabaseClient.from('product_variants').insert(variantRows)
      if (variantError) throw new Error(`Product details were saved, but stock could not be saved: ${variantError.message}`)

      const removedPaths = (editingSlug ? products.find((item) => item.slug === editingSlug)?.image_urls ?? [] : [])
        .filter((url) => !imageUrls.includes(url))
        .map(objectPathFromPublicUrl)
        .filter(Boolean)
      if (removedPaths.length) {
        const { error: cleanupError } = await supabaseClient.storage.from('product-images').remove(removedPaths)
        if (cleanupError) cleanupWarning = `Product saved, but a removed photo could not be cleaned up: ${cleanupError.message}`
      }

      await Promise.all([loadProducts(), refreshCatalog()])
      setForm((current) => ({ ...current, images: imageUrls }))
      setSelectedFiles([])
      setNotice(cleanupWarning || 'Product and size/colour stock saved.')
    } catch (saveError) {
      if (uploadedPaths.length) setNotice('New photos were uploaded. If the save did not complete, check the product photo list before retrying.')
      setError(saveError instanceof Error ? saveError.message : 'The product could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const deleteProduct = async (product) => {
    if (!supabaseClient || !window.confirm(`Delete “${product.name}” and its stock records?`)) return
    setError('')
    setNotice('')
    const { error: deleteError } = await supabaseClient.from('products').delete().eq('slug', product.slug)
    if (deleteError) {
      setError(`Product could not be deleted: ${deleteError.message}`)
      return
    }

    const imagePaths = (product.image_urls ?? []).map(objectPathFromPublicUrl).filter(Boolean)
    if (imagePaths.length) {
      const { error: cleanupError } = await supabaseClient.storage.from('product-images').remove(imagePaths)
      if (cleanupError) setNotice(`Product deleted, but some photos remain in storage: ${cleanupError.message}`)
    }
    if (editingSlug === product.slug) startNewProduct()
    await Promise.all([loadProducts(), refreshCatalog()])
  }

  if (authLoading) {
    return <main className="min-h-screen bg-off-white px-5 pt-36 text-center text-sm text-ink/60">Checking admin access…</main>
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-off-white px-5 pt-36">
        <section className="mx-auto max-w-xl border border-ink/10 bg-white p-8 text-center">
          <h1 className="editorial-heading text-4xl text-ink">Nathara admin</h1>
          <p className="mt-3 text-sm text-ink/65">Sign in with the authorized admin account to manage products and stock.</p>
          <Link to="/account?return=%2Fadmin" className="button-primary mt-6">Sign in</Link>
        </section>
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-off-white px-5 pt-36">
        <section className="mx-auto max-w-xl border border-ink/10 bg-white p-8 text-center">
          <h1 className="editorial-heading text-4xl text-ink">Admin access required</h1>
          <p className="mt-3 text-sm leading-6 text-ink/65">
            This signed-in account does not have the Nathara admin role. Assign the role in Supabase, then sign out and back in.
          </p>
          <Link to="/" className="button-outline mt-6">Return to shop</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-off-white px-4 pb-20 pt-[112px] text-ink sm:px-6 md:px-10 md:pt-32">
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-ink/10 pb-6">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-wine">Nathara · Store management</p>
            <h1 className="editorial-heading mt-2 text-5xl text-ink">Admin dashboard</h1>
            <p className="mt-2 text-xs text-ink/55">Signed in as {user.email}</p>
          </div>
          <button type="button" onClick={startNewProduct} className="button-primary">
            <PackagePlus size={16} /> Add a dress
          </button>
        </div>

        {(error || notice) && (
          <div role={error ? 'alert' : 'status'} className={`mt-5 border p-4 text-sm ${error ? 'border-red-300 bg-red-50 text-red-900' : 'border-peach bg-cream text-ink'}`}>
            {error || notice}
          </div>
        )}

        <section className="mt-8 border border-ink/10 bg-white p-5 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-wine">{editingSlug ? 'Edit listing' : 'New listing'}</p>
              <h2 className="editorial-heading mt-1 text-3xl text-ink">{editingSlug ? form.name : 'Product details'}</h2>
            </div>
            {editingSlug && <button type="button" onClick={startNewProduct} aria-label="Close product editor" className="grid h-9 w-9 place-items-center border border-ink/15"><X size={16} /></button>}
          </div>

          <form onSubmit={saveProduct} className="mt-6 space-y-7">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Product name" value={form.name} onChange={handleNameChange} required />
              <Field label="Product URL slug" value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} required disabled={Boolean(editingSlug)} />
              <Field label="Price (LKR)" type="number" min="0" step="1" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} required />
              <label className="block text-[10px] uppercase tracking-[0.12em] text-ink/70">
                Collection
                <select value={form.collection} onChange={(event) => setForm((current) => ({ ...current, collection: event.target.value }))} className="mt-2 min-h-11 w-full border border-ink/15 bg-white px-3 text-sm normal-case tracking-normal text-ink outline-none focus:border-wine">
                  {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
                </select>
              </label>
              <SelectField label="Dress type" value={form.type} options={filterOptions.dressTypes} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))} />
              <SelectField label="Fabric" value={form.fabric} options={filterOptions.fabrics} onChange={(event) => setForm((current) => ({ ...current, fabric: event.target.value }))} />
              <SelectField label="Occasion" value={form.occasion} options={filterOptions.occasions} onChange={(event) => setForm((current) => ({ ...current, occasion: event.target.value }))} />
              <Field label="Photo badge" value={form.badge} onChange={(event) => setForm((current) => ({ ...current, badge: event.target.value }))} />
              <Field label="Featured order" type="number" min="1" value={form.featured} onChange={(event) => setForm((current) => ({ ...current, featured: event.target.value }))} />
            </div>

            <label className="block text-[10px] uppercase tracking-[0.12em] text-ink/70">
              Description
              <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows={3} className="mt-2 w-full border border-ink/15 bg-white px-3 py-2 text-sm normal-case tracking-normal text-ink outline-none focus:border-wine" />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-[10px] uppercase tracking-[0.12em] text-ink/70">
                Sizes, separated by commas
                <input value={form.sizes} onChange={(event) => setForm((current) => ({ ...current, sizes: event.target.value }))} placeholder="XS, S, M, L" className="mt-2 min-h-11 w-full border border-ink/15 bg-white px-3 text-sm normal-case tracking-normal text-ink outline-none focus:border-wine" />
              </label>
              <label className="block text-[10px] uppercase tracking-[0.12em] text-ink/70">
                Colours (one “Name, #hexcode” per line)
                <textarea value={form.colors} onChange={(event) => setForm((current) => ({ ...current, colors: event.target.value }))} rows={3} placeholder={'Blush, #d9a9a0\nIvory, #eee3d7'} className="mt-2 w-full border border-ink/15 bg-white px-3 py-2 text-sm normal-case tracking-normal text-ink outline-none focus:border-wine" />
              </label>
            </div>

            <div className="border-t border-ink/10 pt-5">
              <h3 className="text-[10px] uppercase tracking-[0.14em] text-ink/75">Stock by size and colour</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {variants.map(({ size, color }) => (
                  <label key={stockKey(size, color)} className="flex items-center justify-between gap-3 border border-ink/10 px-3 py-2 text-xs">
                    <span>{size} · {color}</span>
                    <input type="number" min="0" step="1" aria-label={`${size} ${color} stock`} value={stockByVariant[stockKey(size, color)] ?? '0'} onChange={(event) => setStockByVariant((current) => ({ ...current, [stockKey(size, color)]: event.target.value }))} className="w-20 border border-ink/15 px-2 py-1 text-right outline-none focus:border-wine" />
                  </label>
                ))}
                {!variants.length && <p className="text-xs text-ink/50">Enter sizes and colours to set stock quantities.</p>}
              </div>
            </div>

            <div className="border-t border-ink/10 pt-5">
              <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-wine/40 bg-cream/40 px-4 text-center text-xs text-ink/65">
                <ImagePlus size={21} className="text-wine" />
                <span className="uppercase tracking-[0.13em]">Choose multiple product photos</span>
                <span>JPG, PNG or WebP · up to 8 MB per image</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setSelectedFiles(Array.from(event.target.files ?? []))} className="sr-only" />
              </label>
              {selectedFiles.length > 0 && <p className="mt-2 text-xs text-ink/60">{selectedFiles.length} new photo(s) selected</p>}
              {form.images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
                  {form.images.map((image, index) => (
                    <div key={`${image}-${index}`} className="relative">
                      <img src={image} alt={`Product view ${index + 1}`} className="aspect-[0.8] w-full object-cover" />
                      <button type="button" onClick={() => setForm((current) => ({ ...current, images: current.images.filter((_, imageIndex) => imageIndex !== index) }))} aria-label={`Remove product photo ${index + 1}`} className="absolute right-1 top-1 grid h-7 w-7 place-items-center bg-white/95 text-ink shadow">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-ink/70">
              <input type="checkbox" checked={form.active} onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))} />
              Show this product in the shop
            </label>

            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={saving} className="button-primary disabled:cursor-wait disabled:opacity-60">
                <Save size={15} /> {saving ? 'Saving product…' : 'Save product and stock'}
              </button>
              {editingSlug && <button type="button" onClick={startNewProduct} className="button-outline">Cancel</button>}
            </div>
          </form>
        </section>

        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-wine">Inventory</p>
              <h2 className="editorial-heading mt-1 text-3xl text-ink">Your products</h2>
            </div>
            <button type="button" onClick={() => void loadProducts()} className="text-[10px] uppercase tracking-[0.12em] text-wine underline underline-offset-4">Refresh</button>
          </div>
          {loadingProducts ? <p className="mt-5 text-sm text-ink/55">Loading products…</p> : products.length === 0 ? (
            <p className="mt-5 border border-ink/10 bg-white p-5 text-sm text-ink/60">No products yet. Add your first dress above.</p>
          ) : (
            <div className="mt-5 overflow-x-auto border border-ink/10 bg-white">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead className="bg-cream/70 text-[9px] uppercase tracking-[0.12em] text-ink/65">
                  <tr><th className="p-3">Product</th><th className="p-3">Price</th><th className="p-3">Photos</th><th className="p-3">Total stock</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const stockTotal = (product.product_variants ?? []).reduce((total, variant) => total + Number(variant.stock), 0)
                    return (
                      <tr key={product.slug} className="border-t border-ink/10">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            {product.image_urls?.[0] && <img src={product.image_urls[0]} alt="" className="h-12 w-10 object-cover" />}
                            <span>{product.name}</span>
                          </div>
                        </td>
                        <td className="p-3">{formatPrice(product.price)}</td>
                        <td className="p-3">{product.image_urls?.length ?? 0}</td>
                        <td className="p-3">{stockTotal}</td>
                        <td className="p-3">{product.active ? 'Live' : 'Hidden'}</td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <button type="button" onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`} className="grid h-8 w-8 place-items-center border border-ink/15 text-wine"><Pencil size={14} /></button>
                            <button type="button" onClick={() => void deleteProduct(product)} aria-label={`Delete ${product.name}`} className="grid h-8 w-8 place-items-center border border-ink/15 text-red-800"><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
