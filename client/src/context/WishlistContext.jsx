import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import api from '../lib/api'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setProducts([])
      return
    }
    setLoading(true)
    try {
      const res = await api.get('/api/wishlist')
      setProducts(res.data.wishlist?.products || [])
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    fetchWishlist()
  }, [fetchWishlist])

  const isWishlisted = useCallback(
    (productId) => products.some((p) => p._id === productId),
    [products],
  )

  const toggleWishlist = useCallback(async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to save items to your wishlist')
      return { ok: false }
    }
    const productId = product._id || product
    const exists = isWishlisted(productId)
    try {
      if (exists) {
        const res = await api.delete(`/api/wishlist/remove/${productId}`)
        setProducts(res.data.wishlist?.products || [])
        toast.success('Removed from wishlist')
      } else {
        const res = await api.post('/api/wishlist/add', { productId })
        setProducts(res.data.wishlist?.products || [])
        toast.success('Saved to wishlist')
      }
      return { ok: true, added: !exists }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update wishlist')
      return { ok: false }
    }
  }, [isAuthenticated, isWishlisted])

  const value = useMemo(
    () => ({
      products,
      loading,
      fetchWishlist,
      isWishlisted,
      toggleWishlist,
      setProducts,
    }),
    [products, loading, fetchWishlist, isWishlisted, toggleWishlist],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
