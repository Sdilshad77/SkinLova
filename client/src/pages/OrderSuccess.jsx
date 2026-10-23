import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Package, MapPin, ShoppingBag } from 'lucide-react'
import api from '../lib/api'
import { formatCurrency, formatDateTime, ORDER_STATUS_LABELS } from '../lib/utils'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { FullPageLoader } from '../components/ui/Loader'
import ErrorState from '../components/ui/ErrorState'
import BrandPlaceholder from '../components/BrandPlaceholder'

export default function OrderSuccess() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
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
    load()
  }, [orderId])

  if (loading) return <FullPageLoader label="Confirming your order…" />

  if (error || !order) {
    return (
      <div className="container-app py-16">
        <ErrorState
          title="Order not found"
          message="We couldn't find this order. It may have been placed in another account."
          onRetry={() => navigate('/orders')}
        />
      </div>
    )
  }

  const paid = order.paymentStatus === 'paid'

  return (
    <div className="container-app max-w-3xl py-12 lg:py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.1 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-mint-50"
        >
          <CheckCircle2 className="h-11 w-11 text-mint-600" />
        </motion.div>
        <h1 className="mt-6 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
          {paid ? 'Payment Successful!' : 'Order Confirmed!'}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-ink-500">
          Thank you for shopping with SkinLova. Your order has been{' '}
          {paid ? 'paid and ' : ''}confirmed. We'll send you updates as it ships.
        </p>
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-ink-500">
          <span>Order ID:</span>
          <span className="font-semibold text-ink-900">{order._id}</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-10 overflow-hidden rounded-3xl border border-cream-200 bg-white"
      >
        {/* Status bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 bg-cream-50 px-6 py-4">
          <Badge variant="mint" dot>{ORDER_STATUS_LABELS[order.status] || order.status}</Badge>
          <span className="text-sm text-ink-400">{formatDateTime(order.createdAt)}</span>
        </div>

        <div className="p-6 sm:p-8">
          {/* Products */}
          <div className="space-y-4">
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
                  <p className="line-clamp-1 text-sm font-semibold text-ink-900">{item.name}</p>
                  <p className="text-xs text-ink-400">Qty {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-ink-900">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="mt-6 space-y-2 border-t border-cream-200 pt-5 text-sm">
            <div className="flex justify-between text-ink-600">
              <span>Total ({order.products.length} {order.products.length === 1 ? 'item' : 'items'})</span>
              <span className="font-semibold text-ink-900">{formatCurrency(order.totalPrice)}</span>
            </div>
            <div className="flex justify-between text-ink-600">
              <span>Payment method</span>
              <span className="font-medium text-ink-900">
                {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online (Razorpay)'}
              </span>
            </div>
            <div className="flex justify-between text-ink-600">
              <span>Payment status</span>
              <Badge variant={order.paymentStatus === 'paid' ? 'mint' : order.paymentStatus === 'refunded' ? 'warning' : 'default'}>
                {order.paymentStatus}
              </Badge>
            </div>
          </div>
        </div>

        {/* Shipping */}
        <div className="border-t border-cream-200 bg-cream-50 px-6 py-5 sm:px-8">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blush-600" />
            <div>
              <p className="text-sm font-semibold text-ink-900">Shipping Address</p>
              <p className="mt-1 text-sm text-ink-500">
                {order.shippingAddress.fullName}
                <br />
                {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
                {order.shippingAddress.state} — {order.shippingAddress.pincode}
                <br />
                Phone: {order.shippingAddress.phone}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/products">
          <Button variant="secondary" icon={ShoppingBag}>Continue Shopping</Button>
        </Link>
        <Link to="/orders">
          <Button icon={Package}>View My Orders</Button>
        </Link>
      </div>
    </div>
  )
}
