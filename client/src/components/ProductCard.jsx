import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Heart } from 'lucide-react'
import { motion } from 'framer-motion'
import { useWishlist } from '../context/WishlistContext'
import { useCart } from '../context/CartContext'
import { formatCurrency, discountPercent, CATEGORY_LABELS } from '../lib/utils'
import BrandPlaceholder from './BrandPlaceholder'
import Rating from './ui/Rating'
import Badge from './ui/Badge'

function StockBadge({ stock }) {
  if (stock === 0)
    return <Badge variant="danger">Out of stock</Badge>
  if (stock <= 5)
    return <Badge variant="warning">Only {stock} left</Badge>
  return <Badge variant="mint">In stock</Badge>
}

// Real product photo from the database (Cloudinary), shown in full (no cropping).
// Only falls back to a brand placeholder if there is no image or it fails to load.
function ProductImage({ src, alt }) {
  const [errored, setErrored] = useState(false)

  if (!src || errored) {
    return <BrandPlaceholder className="h-full w-full" />
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setErrored(true)}
      className="h-full w-full object-contain p-3 transition-transform duration-500"
    />
  )
}

export default function ProductCard({ product, rating, reviewCount }) {
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { addToCart } = useCart()

  const wishlisted = isWishlisted(product._id)
  const image = product.images?.[0]
  const discount = discountPercent(product.price, product.discountPrice)
  const price = product.discountPrice || product.price

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', damping: 22, stiffness: 320 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg hover:shadow-blush-900/5"
    >
      <Link
        to={`/products/${product._id}`}
        className="relative block aspect-[4/5] overflow-hidden bg-white"
        aria-label={product.name}
      >
        <ProductImage src={image} alt={product.name} />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-blush-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            {discount}% OFF
          </span>
        )}
        {product.isNew !== false && (
          <span className="absolute left-3 top-3 flex gap-2">
            {discount > 0 ? null : null}
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleWishlist(product)
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`btn-focus absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-all hover:scale-105 ${
            wishlisted ? 'text-blush-600' : 'text-ink-500 hover:text-blush-600'
          }`}
        >
          <Heart className={`h-4.5 w-4.5 ${wishlisted ? 'fill-blush-600' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">
          {product.brand || CATEGORY_LABELS[product.category] || 'SkinLova'}
        </p>
        <Link
          to={`/products/${product._id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-ink-900 transition-colors hover:text-blush-700"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center">
          {rating !== undefined ? (
            <Rating value={rating} size={13} count={reviewCount} showLabel={false} />
          ) : null}
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-ink-900">{formatCurrency(price)}</span>
          {discount > 0 && (
            <span className="text-sm text-ink-400 line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <StockBadge stock={product.stock} />
        </div>

        <button
          type="button"
          disabled={product.stock === 0}
          onClick={() => addToCart(product._id, 1)}
          className="btn-focus mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-ink-900 text-sm font-medium text-white transition-all duration-200 hover:bg-blush-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-cream-200 disabled:text-ink-400"
        >
          <ShoppingBag className="h-4 w-4" />
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </motion.div>
  )
}
