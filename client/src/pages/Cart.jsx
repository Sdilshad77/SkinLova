import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingBag, Heart, Trash2, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import { formatCurrency } from '../lib/utils'
import QuantitySelector from '../components/ui/QuantitySelector'
import EmptyState from '../components/ui/EmptyState'
import { FullPageLoader } from '../components/ui/Loader'
import BrandPlaceholder from '../components/BrandPlaceholder'

export default function Cart() {
  const { cart, loading, updateQuantity, removeFromCart } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } })
    }
  }, [isAuthenticated, navigate])

  if (!isAuthenticated) return <FullPageLoader />

  const items = cart.items || []

  return (
    <div className="container-app-lg py-8 lg:py-12">
      <h1 className="font-display text-3xl font-semibold text-ink-900 sm:text-4xl">Shopping Cart</h1>
      <p className="mt-2 text-ink-500">Review your selected skincare before checkout.</p>

      {loading ? (
        <FullPageLoader label="Loading your cart…" />
      ) : items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="You haven't added any products yet. Explore our collection and find what your skin loves."
            actionLabel="Browse Products"
            onAction={() => navigate('/products')}
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          {/* Items */}
          <div className="space-y-4">
            {items.map((item) => {
              const p = item.product
              return (
                <motion.div
                  key={p._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4 rounded-2xl border border-cream-200 bg-white p-4"
                >
                  <Link to={`/products/${p._id}`} className="block h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-100 sm:h-28 sm:w-24">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <BrandPlaceholder className="h-full w-full" />
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">{p.brand}</p>
                        <Link to={`/products/${p._id}`} className="line-clamp-2 text-sm font-semibold text-ink-900 hover:text-blush-700">
                          {p.name}
                        </Link>
                        <p className="mt-1 text-sm font-bold text-ink-900">
                          {formatCurrency(p.discountPrice || p.price)}
                        </p>
                        {p.discountPrice && p.discountPrice < p.price && (
                          <p className="text-xs text-ink-400 line-through">{formatCurrency(p.price)}</p>
                        )}
                      </div>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QuantitySelector
                        size="sm"
                        value={item.quantity}
                        max={p.stock}
                        onChange={(q) => updateQuantity(p._id, q)}
                      />
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleWishlist(p)}
                          aria-label="Move to wishlist"
                          className={`btn-focus flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                            isWishlisted(p._id) ? 'text-blush-600' : 'text-ink-400 hover:text-blush-600'
                          }`}
                        >
                          <Heart className={`h-4.5 w-4.5 ${isWishlisted(p._id) ? 'fill-blush-600' : ''}`} />
                        </button>
                        <button
                          onClick={() => removeFromCart(p._id)}
                          aria-label="Remove from cart"
                          className="btn-focus flex h-9 w-9 items-center justify-center rounded-full text-ink-400 transition-colors hover:text-danger-600"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}

            <div className="flex items-center justify-between pt-2">
              <Link to="/products" className="btn-focus inline-flex items-center gap-1.5 text-sm font-medium text-blush-700 hover:text-blush-800">
                <ArrowLeft className="h-4 w-4" /> Continue shopping
              </Link>
            </div>
          </div>

          {/* Order summary */}
          <OrderSummary total={cart.totalPrice} onCheckout={() => navigate('/checkout')} />
        </div>
      )}
    </div>
  )
}

export function OrderSummary({ total, onCheckout, subtotal, discount }) {
  const shipping = total >= 499 || total === 0 ? 0 : 49
  const savings = discount || 0
  const finalTotal = total - savings + shipping

  return (
    <div className="h-fit rounded-2xl border border-cream-200 bg-white p-6 lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold text-ink-900">Order Summary</h2>
      <div className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between text-ink-600">
          <span>Subtotal</span>
          <span className="font-medium text-ink-900">{formatCurrency(subtotal ?? total)}</span>
        </div>
        {savings > 0 && (
          <div className="flex justify-between text-mint-600">
            <span>Discount</span>
            <span>- {formatCurrency(savings)}</span>
          </div>
        )}
        <div className="flex justify-between text-ink-600">
          <span>Shipping</span>
          <span className="font-medium text-ink-900">
            {shipping === 0 ? <span className="text-mint-600">Free</span> : formatCurrency(shipping)}
          </span>
        </div>
        <div className="border-t border-cream-200 pt-3">
          <div className="flex justify-between text-base font-semibold text-ink-900">
            <span>Total</span>
            <span>{formatCurrency(finalTotal)}</span>
          </div>
        </div>
      </div>

      <button
        onClick={onCheckout}
        className="btn-focus mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink-900 text-sm font-medium text-white transition-colors hover:bg-blush-600"
      >
        Proceed to Checkout <ArrowRight className="h-4 w-4" />
      </button>

      <ul className="mt-5 space-y-2 text-xs text-ink-400">
        <li className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-mint-600" /> Secure payment
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-mint-600" /> Authentic products
        </li>
      </ul>
    </div>
  )
}
