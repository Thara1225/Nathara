import { useCallback, useEffect, useState } from 'react'
import { CartContext } from './cart'
import { useAuth } from './useAuth'
import { supabaseConfigured } from '../lib/supabase'

const fetchCartItems = async (client, userId) => {
  const { data, error } = await client
    .from('cart_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export function CartProvider({ children }) {
  const { user, supabaseClient, loading: authLoading } = useAuth()
  const [items, setItems] = useState([])
  const [cartOwnerId, setCartOwnerId] = useState(null)
  const [error, setError] = useState('')

  const refreshCart = useCallback(async () => {
    if (!supabaseConfigured || !supabaseClient || !user) return
    try {
      const data = await fetchCartItems(supabaseClient, user.id)
      setItems(data)
      setCartOwnerId(user.id)
      setError('')
    } catch (queryError) {
      setItems([])
      setCartOwnerId(user.id)
      setError(queryError instanceof Error ? queryError.message : 'Your saved cart could not be loaded.')
    }
  }, [supabaseClient, user])

  useEffect(() => {
    if (authLoading || !user || !supabaseConfigured || !supabaseClient) return undefined

    let active = true
    const loadCart = async () => {
      try {
        const data = await fetchCartItems(supabaseClient, user.id)
        if (!active) return
        setItems(data)
        setCartOwnerId(user.id)
        setError('')
      } catch (queryError) {
        if (!active) return
        setItems([])
        setCartOwnerId(user.id)
        setError(queryError instanceof Error ? queryError.message : 'Your saved cart could not be loaded.')
      }
    }

    void loadCart()
    return () => {
      active = false
    }
  }, [authLoading, supabaseClient, user])

  const addItem = async (product, quantity = 1, options = {}) => {
    if (!supabaseConfigured || !supabaseClient) throw new Error('Email accounts are not configured yet.')
    if (!user) throw new Error('Sign in to add items to your saved cart.')
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new Error('Choose a quantity between 1 and 10.')
    }

    const currency = product.currency ?? (product.category ? 'USD' : 'LKR')
    const { error: addError } = await supabaseClient.rpc('add_cart_item', {
      p_product_id: String(product.id),
      p_product_name: product.name,
      p_product_slug: product.slug ?? '',
      p_image_url: product.image,
      p_unit_price: product.price,
      p_currency: currency,
      p_size: options.size ?? '',
      p_color: options.color ?? '',
      p_quantity: quantity,
    })
    if (addError) {
      setError(addError.message)
      throw addError
    }
    await refreshCart()
  }

  const updateQuantity = async (itemId, quantity) => {
    if (!supabaseClient || !user) throw new Error('Sign in to update your saved cart.')
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new Error('Choose a quantity between 1 and 10.')
    }
    const { error: updateError } = await supabaseClient
      .from('cart_items')
      .update({ quantity, updated_at: new Date().toISOString() })
      .eq('id', itemId)
      .eq('user_id', user.id)
    if (updateError) {
      setError(updateError.message)
      throw updateError
    }
    await refreshCart()
  }

  const removeItem = async (itemId) => {
    if (!supabaseClient || !user) throw new Error('Sign in to update your saved cart.')
    const { error: removeError } = await supabaseClient
      .from('cart_items')
      .delete()
      .eq('id', itemId)
      .eq('user_id', user.id)
    if (removeError) {
      setError(removeError.message)
      throw removeError
    }
    await refreshCart()
  }

  return (
    <CartContext.Provider value={{
      items: user && cartOwnerId === user.id ? items : [],
      loading: authLoading || Boolean(user && supabaseConfigured && cartOwnerId !== user.id),
      error: user ? error : '',
      addItem,
      updateQuantity,
      removeItem,
      refreshCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}
