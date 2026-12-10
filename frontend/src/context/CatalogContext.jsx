import { useCallback, useEffect, useState } from 'react'
import { collectionProducts } from '../data/ProductData'
import { useAuth } from './useAuth'
import { CatalogContext } from './catalog'

const fallbackProducts = collectionProducts.map((product) => ({
  ...product,
  images: [product.image],
  currency: 'LKR',
  stockByVariant: {},
}))

const normalizeProduct = (product) => {
  const imageUrls = product.image_urls ?? []
  const variants = product.product_variants ?? []
  const stockByVariant = Object.fromEntries(
    variants.map(({ size, color, stock }) => [`${size}::${color}`, Number(stock)]),
  )

  return {
    ...product,
    id: product.slug,
    slug: product.slug,
    image: imageUrls[0] ?? '',
    images: imageUrls,
    currency: product.currency ?? 'LKR',
    availability: variants.some((variant) => Number(variant.stock) > 0) ? 'In Stock' : 'Out of Stock',
    created: Date.parse(product.created_at ?? '') || 0,
    stockByVariant,
  }
}

export function CatalogProvider({ children }) {
  const { supabaseClient, loading: authLoading, configured } = useAuth()
  const [products, setProducts] = useState(fallbackProducts)
  const [loading, setLoading] = useState(configured)
  const [error, setError] = useState('')

  const refreshCatalog = useCallback(async () => {
    if (!supabaseClient) {
      setLoading(false)
      return
    }

    setLoading(true)
    const { data, error: catalogError } = await supabaseClient
      .from('products')
      .select('*, product_variants(size, color, stock)')
      .eq('active', true)
      .order('featured', { ascending: true })

    if (catalogError) {
      setError(catalogError.message)
      setProducts(fallbackProducts)
    } else {
      setError('')
      setProducts((data ?? []).map(normalizeProduct))
    }
    setLoading(false)
  }, [supabaseClient])

  useEffect(() => {
    let active = true
    if (!supabaseClient) {
      if (!authLoading) {
        Promise.resolve().then(() => {
          if (active) setLoading(false)
        })
      }
      return () => {
        active = false
      }
    }

    const loadCatalog = async () => {
      const { data, error: catalogError } = await supabaseClient
        .from('products')
        .select('*, product_variants(size, color, stock)')
        .eq('active', true)
        .order('featured', { ascending: true })
      if (!active) return
      if (catalogError) {
        setError(catalogError.message)
        setProducts(fallbackProducts)
      } else {
        setError('')
        setProducts((data ?? []).map(normalizeProduct))
      }
      setLoading(false)
    }

    void loadCatalog()
    return () => {
      active = false
    }
  }, [authLoading, supabaseClient])

  return (
    <CatalogContext.Provider value={{ products, loading, error, refreshCatalog }}>
      {children}
    </CatalogContext.Provider>
  )
}
