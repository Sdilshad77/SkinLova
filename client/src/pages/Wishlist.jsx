import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Heart, ArrowRight } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import EmptyState from '../components/ui/EmptyState'
import { FullPageLoader } from '../components/ui/Loader'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton } from '../components/ui/Skeleton'

export default function Wishlist() {
  const { products, loading, fetchWishlist } = useWishlist()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/wishlist' } })
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlist()
    }
  }, [isAuthenticated, fetchWishlist])

  if (!isAuthenticated) return <FullPageLoader />

  return (
    <div className="container-app-lg py-8 lg:py-12">
      <h1 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">My Wishlist</h1>
      <p className="mt-2 text-ink-500">
        {products.length > 0
          ? `${products.length} ${products.length === 1 ? 'product' : 'products'} saved for later.`
          : 'Products you save will appear here.'}
      </p>

      <div className="mt-8">
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Browse our collection and tap the heart to save products you love."
            actionLabel="Explore Products"
            onAction={() => navigate('/products')}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>

      {products.length > 0 && (
        <div className="mt-10 rounded-2xl border border-cream-200 bg-white p-6 text-center">
          <h2 className="text-lg font-semibold text-ink-900">Ready to check out your picks?</h2>
          <p className="mt-1 text-sm text-ink-500">Move your favourites to the cart and get glowing.</p>
          <Link to="/products" className="btn-focus mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blush-700 hover:text-blush-800">
            Shop more <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  )
}
