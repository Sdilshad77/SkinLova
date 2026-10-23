import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../lib/api'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 })
  const [loading, setLoading] = useState(false)

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || isAdmin) {
      setCart({ items: [], totalItems: 0, totalPrice: 0 })
      return
    }
    setLoading(true)
    try {
      const res = await api.get('/api/cart')
      setCart(res.data.cart || { items: [], totalItems: 0, totalPrice: 0 })
    } catch {
      setCart({ items: [], totalItems: 0, totalPrice: 0 })
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, isAdmin])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const addToCart = async (productId, quantity = 1, silent = false) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to your cart')
      return { ok: false }
    }
    try {
      const res = await api.post('/api/cart/add', { productId, quantity })
      const cartData = res.data.cart || res.data
      setCart((prev) => ({
        ...cartData,
        totalItems: cartData.totalItems ?? prev.totalItems,
        totalPrice: cartData.totalPrice ?? prev.totalPrice,
      }))
      if (!silent) toast.success(res.data.message || 'Added to cart')
      return { ok: true }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to cart')
      return { ok: false }
    }
  }

  const updateQuantity = async (productId, quantity) => {
    try {
      const res = await api.put(`/api/cart/update/${productId}`, { quantity })
      setCart(res.data.cart)
      return { ok: true }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update cart')
      return { ok: false }
    }
  }

  const removeFromCart = async (productId) => {
    try {
      const res = await api.delete(`/api/cart/remove/${productId}`)
      setCart(res.data.cart)
      toast.success('Removed from cart')
      return { ok: true }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove item')
      return { ok: false }
    }
  }

  const clearCart = async () => {
    try {
      await api.delete('/api/cart/clear')
      setCart({ items: [], totalItems: 0, totalPrice: 0 })
      return { ok: true }
    } catch {
      return { ok: false }
    }
  }

  const value = {
    cart,
    loading,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
