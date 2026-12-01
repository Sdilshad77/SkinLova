import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ChevronRight,
  Heart,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Truck,
  RefreshCcw,
  Droplets,
  Leaf,
  Pencil,
  Trash2,
} from 'lucide-react'
import api from '../lib/api'
import toast from 'react-hot-toast'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import {
  formatCurrency,
  discountPercent,
  CATEGORY_LABELS,
  SKIN_TYPE_LABELS,
  CONCERN_LABELS,
} from '../lib/utils'
import BrandPlaceholder from '../components/BrandPlaceholder'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Rating from '../components/ui/Rating'
import RatingSummary from '../components/ui/RatingSummary'
import QuantitySelector from '../components/ui/QuantitySelector'
import ErrorState from '../components/ui/ErrorState'
import EmptyState from '../components/ui/EmptyState'
import { MessageSquare } from 'lucide-react'

const tabs = [
  { id: 'description', label: 'Description' },
  { id: 'ingredients', label: 'Ingredients' },
  { id: 'reviews', label: 'Reviews' },
]

function StarInput({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          className="btn-focus p-0.5"
        >
          <StarSVG filled={star <= value} />
        </button>
      ))}
    </div>
  )
}

function StarSVG({ filled }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill={filled ? '#f59e0b' : 'none'} stroke={filled ? '#f59e0b' : '#c7bdb8'} strokeWidth="1.5" aria-hidden="true">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  )
}

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { isAuthenticated, user } = useAuth()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [buying, setBuying] = useState(false)

  const [reviewOpen, setReviewOpen] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const res = await api.get(`/api/products/${id}`)
        setProduct(res.data.product)
      } catch {
        setError(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const loadReviews = async () => {
    setReviewsLoading(true)
    try {
      const res = await api.get(`/api/reviews/product/${id}`)
      setReviews(res.data.reviews || [])
    } catch {
      setReviews([])
    } finally {
      setReviewsLoading(false)
    }
  }

  useEffect(() => {
    if (!loading && product) {
      loadReviews()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, product?._id])

  if (loading) {
    return (
      <div className="container-app py-12">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="h-[420px] animate-pulse rounded-3xl bg-cream-200" />
          <div className="space-y-4">
            <div className="h-3 w-1/4 animate-pulse rounded bg-cream-200" />
            <div className="h-8 w-3/4 animate-pulse rounded bg-cream-200" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-cream-200" />
            <div className="h-24 w-full animate-pulse rounded bg-cream-200" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="container-app py-16">
        <ErrorState
          title="Product not found"
          message="This product may have been removed or is no longer available."
          onRetry={() => navigate('/products')}
        />
      </div>
    )
  }

  const discount = discountPercent(product.price, product.discountPrice)
  const wishlisted = isWishlisted(product._id)
  const images = product.images?.length ? product.images : [null]
  const selectedImage = images[activeImage]

  const handleAddToCart = async () => {
    try {
      await addToCart(product._id, quantity)
    } catch {
      toast.error('Could not add to cart')
    }
  }

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to checkout')
      navigate('/login', { state: { from: '/cart' } })
      return
    }
    setBuying(true)
    try {
      const res = await addToCart(product._id, quantity, true)
      if (res?.ok) navigate('/cart')
    } catch {
      toast.error('Could not add to cart')
    } finally {
      setBuying(false)
    }
  }

  return (
    <div className="container-app-lg py-8 lg:py-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-ink-400" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-blush-700">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link to="/products" className="hover:text-blush-700">Products</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-ink-700">{CATEGORY_LABELS[product.category]}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative overflow-hidden rounded-3xl border border-cream-200 bg-cream-100"
          >
            <div className="aspect-square w-full bg-white">
              {selectedImage ? (
                <img src={selectedImage} alt={product.name} className="h-full w-full object-contain p-4" />
              ) : (
                <BrandPlaceholder className="h-full w-full" label={product.brand} />
              )}
            </div>
            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-blush-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm">
                {discount}% OFF
              </span>
            )}
            <button
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`btn-focus absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-all hover:scale-105 ${
                wishlisted ? 'text-blush-600' : 'text-ink-500'
              }`}
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-blush-600' : ''}`} />
            </button>
          </motion.div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`btn-focus h-20 w-20 overflow-hidden rounded-xl border-2 transition-all ${
                    i === activeImage ? 'border-blush-500' : 'border-cream-200 hover:border-blush-300'
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  {img ? (
                    <img src={img} alt="" className="h-full w-full object-contain p-1" />
                  ) : (
                    <BrandPlaceholder className="h-full w-full" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blush-600">
            {product.brand}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3">
            <Rating value={reviews.length ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)) : 0} size={16} count={reviews.length} />
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-ink-900">
              {formatCurrency(product.discountPrice || product.price)}
            </span>
            {discount > 0 && (
              <span className="text-lg text-ink-400 line-through">{formatCurrency(product.price)}</span>
            )}
            {discount > 0 && <Badge variant="blush">{discount}% off</Badge>}
          </div>

          <div className="mt-3 flex items-center gap-2">
            {product.stock === 0 ? (
              <Badge variant="danger">Out of stock</Badge>
            ) : product.stock <= 5 ? (
              <Badge variant="warning">Only {product.stock} left in stock</Badge>
            ) : (
              <Badge variant="mint" dot>In stock</Badge>
            )}
          </div>

          <p className="mt-6 text-[15px] leading-relaxed text-ink-600">{product.description}</p>

          {/* Skin types */}
          {product.skinTypes?.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold text-ink-900">Suitable for skin types</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.skinTypes.map((st) => (
                  <Badge key={st} variant="default">{SKIN_TYPE_LABELS[st] || st}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Concerns */}
          {product.concerns?.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-ink-900">Targets concerns</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.concerns.map((c) => (
                  <Badge key={c} variant="blush">{CONCERN_LABELS[c] || c}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <QuantitySelector value={quantity} onChange={setQuantity} max={product.stock} />
            <div className="flex flex-1 flex-wrap gap-3">
              <Button
                size="lg"
                icon={ShoppingBag}
                disabled={product.stock === 0}
                onClick={handleAddToCart}
                className="min-w-[160px]"
              >
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                icon={Zap}
                loading={buying}
                disabled={product.stock === 0}
                onClick={handleBuyNow}
                className="min-w-[140px]"
              >
                Buy Now
              </Button>
            </div>
          </div>

          {/* Assurance */}
          <div className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-5 sm:grid-cols-3">
            <Assure icon={Truck} text="Free shipping over ₹499" />
            <Assure icon={RefreshCcw} text="7-day easy returns" />
            <Assure icon={ShieldCheck} text="Dermatologist-informed" />
          </div>

          {product.suitableFor && (
            <p className="mt-5 text-sm text-ink-500">
              <span className="font-medium text-ink-900">Ingredients info: </span>
              {product.suitableFor}
            </p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-16 lg:mt-20">
        <div className="flex gap-1 overflow-x-auto border-b border-cream-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`btn-focus whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-blush-600 text-blush-700'
                  : 'border-transparent text-ink-500 hover:text-ink-900'
              }`}
            >
              {tab.label}
              {tab.id === 'reviews' && ` (${reviews.length})`}
            </button>
          ))}
        </div>

        <div className="py-8">
          {activeTab === 'description' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div className="max-w-3xl space-y-4">
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
                    <Droplets className="h-5 w-5 text-blush-600" /> About this product
                  </h3>
                  <p className="mt-2 leading-relaxed text-ink-600">{product.description}</p>
                </div>
                {product.skinTypes?.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
                      <Leaf className="h-5 w-5 text-mint-600" /> Suitable for
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.skinTypes.map((st) => (
                        <Badge key={st} variant="mint">{SKIN_TYPE_LABELS[st] || st}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'ingredients' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div className="max-w-3xl rounded-2xl border border-cream-200 bg-cream-50 p-6">
                <h3 className="text-lg font-semibold text-ink-900">Ingredients</h3>
                {product.ingredients?.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.ingredients.map((ing) => (
                      <Badge key={ing} variant="outline">{ing}</Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-ink-500">
                    Full ingredient list available on the product packaging.
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <ReviewsTab
              productId={id}
              reviews={reviews}
              setReviews={setReviews}
              reviewsLoading={reviewsLoading}
              loadReviews={loadReviews}
              isAuthenticated={isAuthenticated}
              currentUserId={user?._id || user?.id}
              reviewOpen={reviewOpen}
              setReviewOpen={setReviewOpen}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function Assure({ icon: Icon, text }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-ink-700">
      <Icon className="h-5 w-5 shrink-0 text-blush-600" />
      {text}
    </div>
  )
}

function ReviewsTab({
  productId,
  reviews,
  setReviews,
  reviewsLoading,
  loadReviews,
  isAuthenticated,
  currentUserId,
  reviewOpen,
  setReviewOpen,
}) {
  const [ratingDraft, setRatingDraft] = useState(5)
  const [commentDraft, setCommentDraft] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [confirmingDelete, setConfirmingDelete] = useState(null)

  const startEdit = (review) => {
    setEditingId(review._id)
    setRatingDraft(review.rating)
    setCommentDraft(review.comment)
    setError('')
    setReviewOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setRatingDraft(5)
    setCommentDraft('')
    setError('')
    setReviewOpen(false)
  }

  const handleDelete = async (review) => {
    try {
      await api.delete(`/api/reviews/${review._id}`)
      toast.success('Review deleted')
      setReviews((prev) => prev.filter((r) => r._id !== review._id))
      if (editingId === review._id) cancelEdit()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete review')
    } finally {
      setConfirmingDelete(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (commentDraft.trim().length < 3) {
      setError('Please write a short comment (at least 3 characters).')
      return
    }
    setSubmitting(true)
    try {
      if (editingId) {
        await api.put(`/api/reviews/${editingId}`, {
          rating: ratingDraft,
          comment: commentDraft,
        })
        toast.success('Review updated')
      } else {
        await api.post(`/api/reviews/${productId}`, {
          rating: ratingDraft,
          comment: commentDraft,
        })
        toast.success('Review added successfully')
      }
      cancelEdit()
      loadReviews()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save review')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-2xl border border-cream-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-ink-900">Ratings & Reviews</h3>
          {reviewsLoading ? (
            <div className="mt-6 space-y-3">
              <div className="h-24 animate-pulse rounded-xl bg-cream-200" />
              <div className="h-12 animate-pulse rounded-xl bg-cream-200" />
            </div>
          ) : reviews.length ? (
            <div className="mt-5">
              <RatingSummary reviews={reviews} />
            </div>
          ) : (
            <p className="mt-4 text-sm text-ink-500">No reviews yet. Be the first to share your experience.</p>
          )}

          <div className="mt-6 border-t border-cream-200 pt-5">
            {isAuthenticated ? (
              <Button
                variant="secondary"
                onClick={() => (reviewOpen ? cancelEdit() : setReviewOpen(true))}
              >
                {editingId ? 'Cancel Editing' : 'Write a Review'}
              </Button>
            ) : (
              <p className="text-sm text-ink-500">
                <Link to="/login" className="font-medium text-blush-700">Login</Link> to review this product.
              </p>
            )}
          </div>
        </div>

        <div>
          {reviewOpen && (
            <motion.form
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmit}
              className="mb-6 rounded-2xl border border-cream-200 bg-white p-6"
            >
              <h3 className="text-base font-semibold text-ink-900">
                {editingId ? 'Edit your review' : 'Write your review'}
              </h3>
              <div className="mt-4">
                <p className="mb-1.5 text-sm font-medium text-ink-700">Your rating</p>
                <StarInput value={ratingDraft} onChange={setRatingDraft} />
              </div>
              <div className="mt-4">
                <label htmlFor="review-comment" className="mb-1.5 block text-sm font-medium text-ink-700">
                  Your review
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder="Share what you liked about this product…"
                  className="btn-focus w-full rounded-xl border border-cream-300 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-blush-400 focus:ring-2 focus:ring-blush-200"
                />
                {error && <p className="mt-1.5 text-xs text-danger-600">{error}</p>}
              </div>
              <div className="mt-4 flex gap-3">
                <Button type="submit" loading={submitting}>
                  {editingId ? 'Update Review' : 'Submit Review'}
                </Button>
                <Button type="button" variant="ghost" onClick={cancelEdit}>
                  Cancel
                </Button>
              </div>
            </motion.form>
          )}

          {reviewsLoading ? (
            <div className="space-y-4">
              {[0, 1].map((i) => (
                <div key={i} className="rounded-2xl border border-cream-200 bg-white p-5">
                  <div className="h-4 w-1/3 animate-pulse rounded bg-cream-200" />
                  <div className="mt-3 h-4 w-full animate-pulse rounded bg-cream-200" />
                  <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-cream-200" />
                </div>
              ))}
            </div>
          ) : reviews.length ? (
            <div className="space-y-4">
              {reviews.map((review) => (
                <ReviewCard
                  key={review._id}
                  review={review}
                  isOwn={currentUserId && review.user?._id === currentUserId}
                  onEdit={startEdit}
                  onDelete={handleDelete}
                  confirming={confirmingDelete === review._id}
                  setConfirming={setConfirmingDelete}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="No reviews yet"
              description="Be the first to review this product and help others choose."
            />
          )}
        </div>
      </div>
    </motion.div>
  )
}

function ReviewCard({ review, isOwn, onEdit, onDelete, confirming, setConfirming }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-cream-200 bg-white p-5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush-100 text-sm font-semibold text-blush-700">
            {review.user?.name?.[0]?.toUpperCase() || 'U'}
          </span>
          <div>
            <p className="text-sm font-semibold text-ink-900">{review.user?.name || 'SkinLova User'}</p>
            <Rating value={review.rating} size={13} showLabel={false} />
          </div>
        </div>
        {isOwn && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onEdit(review)}
              aria-label="Edit review"
              className="btn-focus flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-cream-100 hover:text-ink-900"
            >
              <Pencil className="h-4 w-4" />
            </button>
            {confirming ? (
              <div className="flex items-center gap-1">
                <span className="text-xs font-medium text-danger-600">Delete?</span>
                <Button size="xs" variant="danger" onClick={() => onDelete(review)}>
                  Yes
                </Button>
                <Button size="xs" variant="ghost" onClick={() => setConfirming(null)}>
                  No
                </Button>
              </div>
            ) : (
              <button
                onClick={() => setConfirming(review._id)}
                aria-label="Delete review"
                className="btn-focus flex h-8 w-8 items-center justify-center rounded-full text-ink-500 hover:bg-danger-50 hover:text-danger-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-600">{review.comment}</p>
    </motion.div>
  )
}
