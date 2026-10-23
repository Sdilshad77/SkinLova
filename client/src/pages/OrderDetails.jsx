import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, CreditCard, ArrowLeft, Ban } from 'lucide-react'
import api from '../lib/api'
import toast from 'react-hot-toast'
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS } from '../lib/utils'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import OrderStatusStepper from '../components/ui/OrderStatusStepper'
import { FullPageLoader } from '../components/ui/Loader'
import ErrorState from '../components/ui/ErrorState'
import BrandPlaceholder from '../components/BrandPlaceholder'

export default function OrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  const load = async (silent = false) => {
    if (!silent) setLoading(true)
    setError(false)
    try {
      const res = await api.get(`/api/orders/${orderId}`)
      setOrder(res.data.order)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId])

  const handleCancel = async () => {
    setCancelling(true)
    try {
      const res = await api.put(`/api/orders/${orderId}/cancel`)
      toast.success('Order cancelled')
      setOrder(res.data.order)
      setCancelOpen(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <FullPageLoader label="Loading order…" />

  if (error || !order) {
    return (
      <div className="container-app py-16">
        <ErrorState
          title="Order not found"
          message="We couldn't find this order."
          onRetry={() => navigate('/orders')}
        />
      </div>
    )
  }

  const cancelled = order.status === 'cancelled'
  const canCancel = !cancelled && !['shipped', 'delivered'].includes(order.status)

  return (
    <div className="container-app-lg py-8 lg:py-12">
      <Link to="/orders" className="btn-focus inline-flex items-center gap-1.5 text-sm font-medium text-blush-700 hover:text-blush-800">
        <ArrowLeft className="h-4 w-4" /> Back to My Orders
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-cream-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
                  Order #{order._id.slice(-10)}
                </h1>
                <p className="mt-1 text-sm text-ink-500">Placed on {formatDateTime(order.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={cancelled ? 'danger' : 'mint'} dot>{ORDER_STATUS_LABELS[order.status]}</Badge>
                <Badge variant={order.paymentStatus === 'paid' ? 'mint' : 'default'}>{order.paymentStatus}</Badge>
              </div>
            </div>
            {!cancelled && <div className="mt-6"><OrderStatusStepper status={order.status} /></div>}
          </motion.div>

          {/* Product list */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-ink-900">Items</h2>
            <div className="mt-4 space-y-4">
              {order.products.map((item) => (
                <div key={item._id} className="flex items-center gap-4">
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-100">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <BrandPlaceholder className="h-full w-full" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link to={item.product?._id ? `/products/${item.product._id}` : '#'} className="line-clamp-1 text-sm font-semibold text-ink-900 hover:text-blush-700">
                      {item.name}
                    </Link>
                    <p className="text-xs text-ink-400">Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-ink-900">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2 border-t border-cream-200 pt-5 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Subtotal</span>
                <span className="font-semibold text-ink-900">{formatCurrency(order.totalPrice)}</span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Shipping</span>
                <span className="text-mint-600">Free</span>
              </div>
              <div className="flex justify-between border-t border-cream-200 pt-2 text-base font-semibold text-ink-900">
                <span>Total</span>
                <span>{formatCurrency(order.totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Shipping */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
              <MapPin className="h-5 w-5 text-blush-600" /> Shipping Address
            </h2>
            <div className="mt-4 text-sm text-ink-600">
              <p className="font-semibold text-ink-900">{order.shippingAddress?.fullName}</p>
              <p className="mt-1">{order.shippingAddress?.address}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.pincode}</p>
              <p className="mt-1">Phone: {order.shippingAddress?.phone}</p>
            </div>
          </div>

          {/* Payment */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-900">
              <CreditCard className="h-5 w-5 text-blush-600" /> Payment
            </h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Method</span>
                <span className="font-medium text-ink-900">
                  {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online (Razorpay)'}
                </span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Status</span>
                <Badge variant={order.paymentStatus === 'paid' ? 'mint' : order.paymentStatus === 'refunded' ? 'warning' : 'default'}>
                  {order.paymentStatus}
                </Badge>
              </div>
              {order.paymentId && (
                <div className="flex justify-between text-ink-600">
                  <span>Payment ID</span>
                  <span className="font-medium text-ink-900">{order.paymentId}</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          {canCancel && (
            <div className="rounded-3xl border border-cream-200 bg-white p-6">
              <Button variant="danger" size="lg" className="w-full" icon={Ban} onClick={() => setCancelOpen(true)}>
                Cancel Order
              </Button>
              <p className="mt-3 text-center text-xs text-ink-400">
                You can cancel before your order is shipped.
              </p>
            </div>
          )}
        </div>
      </div>

      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel this order?" size="sm">
        <p className="text-sm text-ink-600">
          Are you sure you want to cancel order #{order._id.slice(-10)}? This action cannot be undone.
          {order.paymentStatus === 'paid' && ' Your refund will be processed.'}
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="danger" className="flex-1" icon={Ban} loading={cancelling} onClick={handleCancel}>
            Yes, Cancel Order
          </Button>
          <Button variant="secondary" className="flex-1" onClick={() => setCancelOpen(false)}>
            Keep Order
          </Button>
        </div>
      </Modal>
    </div>
  )
}
